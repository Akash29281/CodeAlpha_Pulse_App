import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Share, useColorScheme } from 'react-native';
import { Pedometer } from 'expo-sensors';
import * as db from './db';
import { lightTheme, darkTheme } from './theme';
import {
  addDays,
  buildSeries,
  clamp,
  computeStreak,
  dateKey,
  estimateCalories,
  normalizePhone,
  summarize,
} from './utils';

const SYNC_URL = process.env.EXPO_PUBLIC_SYNC_URL || '';

async function pushRemote(phone, body) {
  if (!SYNC_URL || !phone) return;
  try {
    await fetch(`${SYNC_URL}/sync/${encodeURIComponent(phone)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    /* offline or unreachable; local sync_accounts remains up to date */
  }
}

async function pullRemote(phone) {
  if (!SYNC_URL || !phone) return null;
  try {
    const res = await fetch(`${SYNC_URL}/sync/${encodeURIComponent(phone)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.payload) return data;
  } catch {
    /* offline or unreachable */
  }
  return null;
}

const DEFAULT_SETTINGS = {
  name: '',
  avatar: '',
  phone: '',
  lastSyncedAt: '',
  goalKey: 'stamina',
  stepGoal: 10000,
  kcalGoal: 750,
  minGoal: 90,
  weeklyGoal: 5,
  theme: 'system', // 'system' | 'light' | 'dark'
  onboarded: false,
};

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export const useTheme = () => useContext(Ctx).theme;

export function AppProvider({ children }) {
  const systemScheme = useColorScheme();
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [workouts, setWorkouts] = useState([]);
  const [steps, setSteps] = useState({});
  const [pedometerStatus, setPedometerStatus] = useState('checking');
  const [liveSteps, setLiveSteps] = useState(0);
  const lastWatchedRef = useRef(0);
  const pendingStepsRef = useRef(0);
  const pedometerSubRef = useRef(null);

  const syncAccountData = useCallback(async (phone, nextSettings, nextWorkouts, nextSteps) => {
    if (!phone) return null;
    const now = new Date().toISOString();
    const syncedSettings = { ...nextSettings, phone, lastSyncedAt: now };
    const payload = { settings: syncedSettings, workouts: nextWorkouts, steps: nextSteps };
    await db.saveSyncedAccount(phone, payload, now);
    await db.saveSettings({ lastSyncedAt: now });
    setSettings((prev) => ({ ...prev, lastSyncedAt: now }));
    pushRemote(phone, { payload, updatedAt: now });
    return now;
  }, []);

  const refresh = useCallback(
    async (shouldSync = false) => {
      const [s, w, st] = await Promise.all([db.loadSettings(), db.listWorkouts(), db.listSteps()]);
      const merged = { ...DEFAULT_SETTINGS, ...s };
      setSettings(merged);
      setWorkouts(w);
      setSteps(st);
      if (shouldSync && merged.phone) {
        await syncAccountData(merged.phone, merged, w, st);
      }
    },
    [syncAccountData]
  );

  useEffect(() => {
    refresh(false)
      .catch((e) => console.warn('Failed to load data', e))
      .finally(() => setReady(true));
  }, [refresh]);

  const updateSettings = useCallback(
    async (patch) => {
      const nextSettings = { ...settings, ...patch };
      setSettings(nextSettings);
      await db.saveSettings(patch);
      if (nextSettings.phone) {
        await syncAccountData(nextSettings.phone, nextSettings, workouts, steps);
      }
    },
    [settings, workouts, steps, syncAccountData]
  );

  const addWorkout = useCallback(
    async ({ type, duration, calories, daysAgo = 0, distanceKm = 0, route = [] }) => {
      const when = new Date();
      when.setDate(when.getDate() - daysAgo);
      const mins = clamp(Math.round(duration), 1, 600);
      const kcal =
        calories && calories > 0 ? Math.round(calories) : estimateCalories(type, mins);
      await db.insertWorkout({
        type,
        duration: mins,
        calories: kcal,
        day: dateKey(when),
        startedAt: when.toISOString(),
        distanceKm,
        route,
      });
      await refresh(true);
    },
    [refresh]
  );

  const deleteWorkout = useCallback(
    async (id) => {
      await db.removeWorkout(id);
      await refresh(true);
    },
    [refresh]
  );

  const addSteps = useCallback(
    async (count, daysAgo = 0) => {
      const n = Math.round(count);
      if (!n || n < 1) return;
      await db.addSteps(dateKey(addDays(new Date(), -daysAgo)), clamp(n, 1, 100000));
      await refresh(true);
    },
    [refresh]
  );

  const flushPendingSteps = useCallback(async () => {
    const n = pendingStepsRef.current;
    if (n < 1) return;
    pendingStepsRef.current = 0;
    setLiveSteps(0);
    await addSteps(n, 0);
  }, [addSteps]);

  const startPedometer = useCallback(async () => {
    try {
      const available = await Pedometer.isAvailableAsync();
      if (!available) {
        setPedometerStatus('unavailable');
        return false;
      }
      const perm = await Pedometer.requestPermissionsAsync();
      if (!perm.granted) {
        setPedometerStatus('denied');
        return false;
      }
      if (pedometerSubRef.current) {
        pedometerSubRef.current.remove();
        pedometerSubRef.current = null;
      }
      lastWatchedRef.current = 0;
      setPedometerStatus('active');
      pedometerSubRef.current = Pedometer.watchStepCount((res) => {
        const total = res?.steps || 0;
        if (total < lastWatchedRef.current) {
          lastWatchedRef.current = 0;
        }
        const delta = total - lastWatchedRef.current;
        if (delta > 0) {
          lastWatchedRef.current = total;
          pendingStepsRef.current += delta;
          setLiveSteps(pendingStepsRef.current);
          if (pendingStepsRef.current >= 10) {
            flushPendingSteps().catch(() => {});
          }
        }
      });
      return true;
    } catch {
      setPedometerStatus('unavailable');
      return false;
    }
  }, [flushPendingSteps]);

  useEffect(() => {
    if (!ready) return undefined;
    startPedometer();
    const timer = setInterval(() => {
      flushPendingSteps().catch(() => {});
    }, 5000);
    const appSub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        flushPendingSteps().catch(() => {});
      }
    });
    return () => {
      clearInterval(timer);
      appSub.remove();
      if (pedometerSubRef.current) {
        pedometerSubRef.current.remove();
        pedometerSubRef.current = null;
      }
      flushPendingSteps().catch(() => {});
    };
  }, [ready, startPedometer, flushPendingSteps]);

  const loginWithPhone = useCallback(
    async (rawPhone) => {
      const phone = normalizePhone(rawPhone);
      const [local, remote] = await Promise.all([db.getSyncedAccount(phone), pullRemote(phone)]);
      let chosen = local;
      if (remote && (!local || remote.updatedAt > local.updatedAt)) {
        chosen = remote;
      }

      const now = new Date().toISOString();
      if (chosen && chosen.payload) {
        const restoredPayload = {
          settings: { ...DEFAULT_SETTINGS, ...chosen.payload.settings, phone, lastSyncedAt: now },
          workouts: chosen.payload.workouts || [],
          steps: chosen.payload.steps || {},
        };
        await db.replaceActiveData(restoredPayload);
        await db.saveSyncedAccount(phone, restoredPayload, now);
        pushRemote(phone, { payload: restoredPayload, updatedAt: now });
        await refresh(false);
        return {
          restored: true,
          onboarded: !!restoredPayload.settings.onboarded,
          workoutsCount: restoredPayload.workouts.length,
        };
      }

      const nextSettings = { ...settings, phone, lastSyncedAt: now };
      await db.saveSettings({ phone, lastSyncedAt: now });
      const initialPayload = { settings: nextSettings, workouts, steps };
      await db.saveSyncedAccount(phone, initialPayload, now);
      pushRemote(phone, { payload: initialPayload, updatedAt: now });
      setSettings(nextSettings);
      return {
        restored: false,
        onboarded: !!nextSettings.onboarded,
        workoutsCount: workouts.length,
      };
    },
    [settings, workouts, steps, refresh]
  );

  const syncNow = useCallback(async () => {
    if (!settings.phone) return { ok: false };
    const remote = await pullRemote(settings.phone);
    if (remote && remote.payload && (!settings.lastSyncedAt || remote.updatedAt > settings.lastSyncedAt)) {
      const now = new Date().toISOString();
      const restoredPayload = {
        settings: { ...DEFAULT_SETTINGS, ...remote.payload.settings, phone: settings.phone, lastSyncedAt: now },
        workouts: remote.payload.workouts || [],
        steps: remote.payload.steps || {},
      };
      await db.replaceActiveData(restoredPayload);
      await db.saveSyncedAccount(settings.phone, restoredPayload, now);
      await refresh(false);
      return { ok: true, pulled: true };
    }
    await syncAccountData(settings.phone, settings, workouts, steps);
    return { ok: true, pulled: false };
  }, [settings, workouts, steps, refresh, syncAccountData]);

  const signOut = useCallback(async () => {
    if (settings.phone) {
      await syncAccountData(settings.phone, settings, workouts, steps);
    }
    await db.clearSessionData();
    await refresh(false);
  }, [settings, workouts, steps, syncAccountData, refresh]);

  const exportData = useCallback(async () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), settings, workouts, steps }, null, 2);
    await Share.share({ message: payload, title: 'Pulse data export' });
  }, [settings, workouts, steps]);

  const clearAll = useCallback(async () => {
    await db.clearEverything();
    await refresh(false);
  }, [refresh]);

  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && systemScheme === 'dark');
  const theme = isDark ? darkTheme : lightTheme;

  const derived = useMemo(() => {
    const today = new Date();
    const liveTodayKey = dateKey(today);
    const mergedSteps =
      liveSteps > 0 ? { ...steps, [liveTodayKey]: (steps[liveTodayKey] || 0) + liveSteps } : steps;
    const week = buildSeries(7, workouts, mergedSteps, today);
    const todayStats = week[week.length - 1];
    return {
      week,
      today: todayStats,
      weekSummary: summarize(week),
      streak: computeStreak(workouts, mergedSteps, today),
    };
  }, [workouts, steps, liveSteps]);

  const value = useMemo(
    () => ({
      ready,
      settings,
      workouts,
      steps,
      pedometerStatus,
      theme,
      isDark,
      ...derived,
      updateSettings,
      addWorkout,
      deleteWorkout,
      addSteps,
      enableStepTracking: startPedometer,
      loginWithPhone,
      syncNow,
      signOut,
      exportData,
      clearAll,
    }),
    [ready, settings, workouts, steps, pedometerStatus, theme, isDark, derived, updateSettings, addWorkout, deleteWorkout, addSteps, startPedometer, loginWithPhone, syncNow, signOut, exportData, clearAll]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
