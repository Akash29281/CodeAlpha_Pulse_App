import React, { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import * as Location from 'expo-location';
import Glass from '../components/Glass';
import Icon from '../components/Icon';
import RouteMap from '../components/RouteMap';
import T from '../components/T';
import Screen, { Footer } from '../components/Screen';
import { Chip, Header, IconBadge, PrimaryButton, Segmented } from '../components/Controls';
import { useApp } from '../store';
import { FONT, WORKOUT_TYPES } from '../theme';
import { clamp, estimateCalories, fmtNum, formatPace, formatTimer } from '../utils';
import {
  pushForegroundLocation,
  resetRouteBuffer,
  startBackgroundLocation,
  stopBackgroundLocation,
  subscribeRouteUpdates,
} from '../locationTask';

const QUICK = [15, 30, 45, 60];
const OUTDOOR_TYPES = new Set(['Running', 'Cycling']);
const digits = (s) => s.replace(/[^0-9]/g, '');

export default function Log({ nav }) {
  const { theme: t, addWorkout, addSteps } = useApp();
  const [mode, setMode] = useState('live');
  const [type, setType] = useState('Running');

  // Manual entry state
  const [duration, setDuration] = useState(45);
  const [calories, setCalories] = useState('');
  const [daysAgo, setDaysAgo] = useState(0);
  const [stepsText, setStepsText] = useState('');
  const [stepsMsg, setStepsMsg] = useState('');
  const [saving, setSaving] = useState(false);

  // Live tracker state
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [routePoints, setRoutePoints] = useState([]);
  const [currentCoord, setCurrentCoord] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('ready'); // 'ready' | 'background' | 'foreground' | 'denied' | 'indoor'
  const locSubRef = useRef(null);

  const isOutdoor = OUTDOOR_TYPES.has(type);
  const liveMinutes = elapsedSec / 60;
  const liveKcal = Math.round(estimateCalories(type, liveMinutes));
  const estimate = estimateCalories(type, duration);
  const step = (d) => setDuration((v) => clamp(v + d, 5, 300));

  const stopGps = () => {
    if (locSubRef.current) {
      locSubRef.current.remove();
      locSubRef.current = null;
    }
    stopBackgroundLocation();
  };

  useEffect(() => {
    const unsub = subscribeRouteUpdates(({ points, distanceKm: d }) => {
      setRoutePoints(points);
      setDistanceKm(d);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (!mounted || !perm.granted) return;
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (mounted && pos?.coords) {
          setCurrentCoord({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        }
      } catch {}
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!running) {
      stopGps();
      return undefined;
    }

    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    let active = true;
    const startGps = async () => {
      if (!isOutdoor) {
        setGpsStatus('indoor');
        return;
      }
      try {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        if (!perm.granted) {
          setGpsStatus('denied');
          return;
        }
        const bgOk = await startBackgroundLocation();
        if (!active) return;
        setGpsStatus(bgOk ? 'background' : 'foreground');

        locSubRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 2000,
            distanceInterval: 5,
          },
          (pos) => {
            if (pos?.coords) {
              setCurrentCoord({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
              pushForegroundLocation(pos.coords);
            }
          }
        );
      } catch {
        if (active) setGpsStatus('denied');
      }
    };

    startGps();

    return () => {
      active = false;
      clearInterval(timer);
      stopGps();
    };
  }, [running, isOutdoor]);

  const resetLive = () => {
    setRunning(false);
    setElapsedSec(0);
    resetRouteBuffer();
    setGpsStatus('ready');
  };

  const finishLive = async () => {
    if (saving || elapsedSec < 5) {
      Alert.alert('Too short', 'Track at least 5 seconds before saving your workout.');
      return;
    }
    setRunning(false);
    stopGps();
    setSaving(true);
    try {
      const mins = Math.max(1, Math.round(elapsedSec / 60));
      const kcal = Math.max(1, liveKcal || estimateCalories(type, mins));
      await addWorkout({
        type,
        duration: mins,
        calories: kcal,
        daysAgo: 0,
        distanceKm: isOutdoor ? Number(distanceKm.toFixed(2)) : 0,
        route: isOutdoor ? routePoints : [],
      });
      resetRouteBuffer();
      nav.back();
    } catch (e) {
      setSaving(false);
      Alert.alert('Could not save', 'Something went wrong saving your workout. Please try again.');
    }
  };

  const saveManual = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await addWorkout({ type, duration, calories: Number(calories) || 0, daysAgo });
      nav.back();
    } catch (e) {
      setSaving(false);
      Alert.alert('Could not save', 'Something went wrong saving your workout. Please try again.');
    }
  };

  const saveSteps = async () => {
    const n = Number(stepsText);
    if (!n) return;
    try {
      await addSteps(n, daysAgo);
      setStepsMsg(`Added ${fmtNum(n)} steps`);
      setStepsText('');
    } catch (e) {
      Alert.alert('Could not save', 'Something went wrong adding steps. Please try again.');
    }
  };

  const inputStyle = { fontFamily: FONT[800], color: t.text, padding: 0 };

  return (
    <Screen
      footer={
        <Footer>
          {mode === 'live' ? (
            <PrimaryButton
              label={elapsedSec === 0 && !running ? 'Start live workout' : saving ? 'Saving...' : 'Finish & Save'}
              onPress={elapsedSec === 0 && !running ? () => setRunning(true) : finishLive}
              disabled={saving}
            />
          ) : (
            <PrimaryButton label="Save workout" onPress={saveManual} disabled={saving} />
          )}
        </Footer>
      }
    >
      <Header sub={mode === 'live' ? 'Real-time tracking' : 'New entry'} title="Log workout" onBack={() => nav.back()} />

      <Segmented
        options={[
          { key: 'live', label: 'Live Tracker' },
          { key: 'manual', label: 'Manual Log' },
        ]}
        value={mode}
        onChange={(nextMode) => {
          if (running && nextMode !== 'live') {
            Alert.alert('Pause tracker?', 'Pause your live workout before switching to manual log.', [
              { text: 'Keep tracking', style: 'cancel' },
              {
                text: 'Pause & switch',
                onPress: () => {
                  setRunning(false);
                  setMode(nextMode);
                },
              },
            ]);
            return;
          }
          setMode(nextMode);
        }}
      />

      <View style={{ gap: 10 }}>
        <T w={700} size={14}>
          Exercise type
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {WORKOUT_TYPES.map((w) => (
            <Chip key={w.key} label={w.key} active={w.key === type} onPress={() => !running && setType(w.key)} />
          ))}
        </View>
      </View>

      {mode === 'live' ? (
        <>
          <Glass radius={32} intensity={30} contentStyle={{ padding: 24, alignItems: 'center', gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: running ? t.accent.mint.fg : t.sub,
                }}
              />
              <T w={700} size={12} color={running ? t.accent.mint.fg : t.sub} style={{ textTransform: 'uppercase', letterSpacing: 0.8 }}>
                {running
                  ? gpsStatus === 'background'
                    ? 'Background GPS + Timer active'
                    : gpsStatus === 'foreground'
                      ? 'Live GPS + Timer active'
                      : gpsStatus === 'denied'
                        ? 'Timer active (GPS permission off)'
                        : 'Live timer active'
                  : elapsedSec > 0
                    ? 'Paused'
                    : isOutdoor
                      ? 'Ready for GPS + Timer'
                      : 'Ready for Timer'}
              </T>
            </View>

            {isOutdoor && (
              <View style={{ alignSelf: 'stretch' }}>
                <RouteMap points={routePoints} centerCoord={currentCoord} height={200} />
              </View>
            )}

            <T w={800} size={56} style={{ letterSpacing: -2, lineHeight: 64 }}>
              {formatTimer(elapsedSec)}
            </T>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setRunning((r) => !r)}
                style={{
                  height: 44,
                  paddingHorizontal: 22,
                  borderRadius: 22,
                  justifyContent: 'center',
                  backgroundColor: running ? t.glassStrong : t.primary,
                  borderWidth: running ? 1 : 0,
                  borderColor: t.chipActiveBorder,
                }}
              >
                <T w={700} size={14} color={running ? t.text : t.onPrimary}>
                  {running ? 'Pause' : elapsedSec > 0 ? 'Resume' : 'Start'}
                </T>
              </Pressable>
              {elapsedSec > 0 && !running && (
                <Pressable
                  accessibilityRole="button"
                  onPress={resetLive}
                  style={{
                    height: 44,
                    paddingHorizontal: 18,
                    borderRadius: 22,
                    justifyContent: 'center',
                    borderWidth: 1,
                    borderColor: t.divider,
                  }}
                >
                  <T w={600} size={14} sub>
                    Reset
                  </T>
                </Pressable>
              )}
            </View>
          </Glass>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Glass style={{ flex: 1 }} contentStyle={{ padding: 14, gap: 6 }}>
              <IconBadge icon="route" accent="mint" size={30} />
              <T w={800} size={22} style={{ letterSpacing: -0.5 }}>
                {isOutdoor ? distanceKm.toFixed(2) : '—'}
              </T>
              <T w={600} size={12} sub>
                {isOutdoor ? 'km (GPS)' : 'indoor'}
              </T>
            </Glass>

            <Glass style={{ flex: 1 }} contentStyle={{ padding: 14, gap: 6 }}>
              <IconBadge icon="trend" accent="violet" size={30} />
              <T w={800} size={18} style={{ letterSpacing: -0.5 }}>
                {isOutdoor ? formatPace(elapsedSec, distanceKm) : '—'}
              </T>
              <T w={600} size={12} sub>
                live pace
              </T>
            </Glass>

            <Glass style={{ flex: 1 }} contentStyle={{ padding: 14, gap: 6 }}>
              <IconBadge icon="flame" accent="pink" size={30} />
              <T w={800} size={22} style={{ letterSpacing: -0.5 }}>
                {liveKcal}
              </T>
              <T w={600} size={12} sub>
                kcal est.
              </T>
            </Glass>
          </View>
        </>
      ) : (
        <>
          <Glass radius={32} intensity={30} contentStyle={{ padding: 20, alignItems: 'center', gap: 12 }}>
            <T w={700} size={14} style={{ alignSelf: 'flex-start' }}>
              Duration
            </T>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch' }}>
              <Pressable accessibilityRole="button" accessibilityLabel="Decrease duration" onPress={() => step(-5)}>
                <Glass radius={26} strong style={{ width: 52, height: 52 }} contentStyle={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="minus" size={22} color={t.text} stroke={2.2} />
                </Glass>
              </Pressable>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <T w={800} size={56} style={{ letterSpacing: -2, lineHeight: 62 }}>
                  {duration}
                </T>
                <T w={600} size={18} sub>
                  min
                </T>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Increase duration" onPress={() => step(5)}>
                <Glass radius={26} strong style={{ width: 52, height: 52 }} contentStyle={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="plus" size={22} color={t.text} stroke={2.2} />
                </Glass>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {QUICK.map((q) => {
                const on = q === duration;
                return (
                  <Pressable
                    key={q}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    onPress={() => setDuration(q)}
                    style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center', borderWidth: 1, borderColor: on ? t.chipActiveBorder : t.divider, backgroundColor: on ? t.navActive : 'transparent' }}
                  >
                    <T w={on ? 700 : 600} size={13} color={on ? t.chipActiveFg : t.text}>
                      {q} min
                    </T>
                  </Pressable>
                );
              })}
            </View>
          </Glass>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Glass style={{ flex: 1 }} contentStyle={{ paddingHorizontal: 16, paddingVertical: 14, gap: 4 }}>
              <T w={700} size={12} sub>
                Calories burned
              </T>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                <TextInput
                  accessibilityLabel="Calories burned"
                  value={calories}
                  onChangeText={(s) => setCalories(digits(s).slice(0, 5))}
                  keyboardType="number-pad"
                  placeholder={String(estimate)}
                  placeholderTextColor={t.sub}
                  style={[inputStyle, { fontSize: 28, minWidth: 64 }]}
                />
                <T w={600} size={13} sub>
                  kcal
                </T>
              </View>
            </Glass>
            <View style={{ flex: 1, gap: 6 }}>
              <T w={700} size={12} sub>
                When
              </T>
              <Segmented
                options={[
                  { key: 0, label: 'Today' },
                  { key: 1, label: 'Yesterday' },
                ]}
                value={daysAgo}
                onChange={setDaysAgo}
              />
            </View>
          </View>

          <Glass radius={22} bg={t.glass} contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
            <IconBadge icon="flame" accent="pink" size={32} />
            <T w={500} size={13} sub style={{ flex: 1, lineHeight: 18 }}>
              Leave calories empty and we'll estimate about {estimate} kcal from the type and duration.
            </T>
          </Glass>

          <Glass radius={26} contentStyle={{ padding: 16, gap: 12 }}>
            <T w={700} size={14}>
              Add steps
            </T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TextInput
                accessibilityLabel="Steps to add"
                value={stepsText}
                onChangeText={(s) => {
                  setStepsMsg('');
                  setStepsText(digits(s).slice(0, 6));
                }}
                keyboardType="number-pad"
                placeholder="e.g. 2500"
                placeholderTextColor={t.sub}
                style={[inputStyle, { flex: 1, fontSize: 24, height: 44 }]}
              />
              <Pressable
                accessibilityRole="button"
                onPress={saveSteps}
                disabled={!stepsText}
                style={{ height: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center', backgroundColor: t.primary, opacity: stepsText ? 1 : 0.4 }}
              >
                <T w={700} size={14} color={t.onPrimary}>
                  Add
                </T>
              </Pressable>
            </View>
            {!!stepsMsg && (
              <T w={600} size={12} color={t.accent.mint.fg}>
                {stepsMsg}
                {daysAgo === 1 ? ' for yesterday' : ' for today'}
              </T>
            )}
          </Glass>
        </>
      )}
    </Screen>
  );
}
