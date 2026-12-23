import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Share, useColorScheme } from 'react-native';
import * as db from './db';
import { lightTheme, darkTheme } from './theme';
import {
  addDays,
  buildSeries,
  clamp,
  computeStreak,
  dateKey,
  estimateCalories,
  summarize,
} from './utils';

const DEFAULT_SETTINGS = {
  name: '',
  avatar: '',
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

  const refresh = useCallback(async () => {
    const [s, w, st] = await Promise.all([db.loadSettings(), db.listWorkouts(), db.listSteps()]);
    setSettings({ ...DEFAULT_SETTINGS, ...s });
    setWorkouts(w);
    setSteps(st);
  }, []);

  useEffect(() => {
    refresh()
      .catch((e) => console.warn('Failed to load data', e))
      .finally(() => setReady(true));
  }, [refresh]);

  const updateSettings = useCallback(async (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    await db.saveSettings(patch);
  }, []);

  const addWorkout = useCallback(
    async ({ type, duration, calories, daysAgo = 0 }) => {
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
      });
      await refresh();
    },
    [refresh]
  );

  const deleteWorkout = useCallback(
    async (id) => {
      await db.removeWorkout(id);
      await refresh();
    },
    [refresh]
  );

  const addSteps = useCallback(
    async (count, daysAgo = 0) => {
      const n = Math.round(count);
      if (!n || n < 1) return;
      await db.addSteps(dateKey(addDays(new Date(), -daysAgo)), clamp(n, 1, 100000));
      await refresh();
    },
    [refresh]
  );

  const exportData = useCallback(async () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), settings, workouts, steps }, null, 2);
    await Share.share({ message: payload, title: 'Pulse data export' });
  }, [settings, workouts, steps]);

  const clearAll = useCallback(async () => {
    await db.clearEverything();
    await refresh();
  }, [refresh]);

  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && systemScheme === 'dark');
  const theme = isDark ? darkTheme : lightTheme;

  const derived = useMemo(() => {
    const today = new Date();
    const week = buildSeries(7, workouts, steps, today);
    const todayStats = week[week.length - 1];
    return {
      week,
      today: todayStats,
      weekSummary: summarize(week),
      streak: computeStreak(workouts, steps, today),
    };
  }, [workouts, steps]);

  const value = useMemo(
    () => ({
      ready,
      settings,
      workouts,
      steps,
      theme,
      isDark,
      ...derived,
      updateSettings,
      addWorkout,
      deleteWorkout,
      addSteps,
      exportData,
      clearAll,
    }),
    [ready, settings, workouts, steps, theme, isDark, derived, updateSettings, addWorkout, deleteWorkout, addSteps, exportData, clearAll]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
