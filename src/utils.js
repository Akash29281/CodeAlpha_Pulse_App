// Pure helpers: no React / native imports so they are easy to test.
import { typeInfo } from './theme.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pad = (n) => String(n).padStart(2, '0');

// Local calendar day as "YYYY-MM-DD".
export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const addDays = (d, n) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12, 0, 0);
  return x;
};

export const parseKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};

export const fmtNum = (n) =>
  String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const weekdayLong = (key) => DAY_LONG[parseKey(key).getDay()];

export const longDate = (d = new Date()) =>
  `${DAY_LONG[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;

export const friendlyDay = (key, today = new Date()) => {
  if (key === dateKey(today)) return 'Today';
  if (key === dateKey(addDays(today, -1))) return 'Yesterday';
  const d = parseKey(key);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

export const rangeLabel = (days, today = new Date()) => {
  const a = addDays(today, -(days - 1));
  const fmt = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return `${fmt(a)} – ${fmt(today)}`;
};

export const timeLabel = (iso) => {
  const d = new Date(iso);
  let h = d.getHours();
  const m = pad(d.getMinutes());
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
};

// kcal = MET x body weight (kg) x hours. 70 kg is a reasonable default estimate.
export const estimateCalories = (type, minutes, weightKg = 70) =>
  Math.round(typeInfo(type).met * weightKg * (minutes / 60));

// Rough stride-based distance estimate (0.78 m per step).
export const stepsToKm = (steps) => (steps * 0.00078);

// One entry per day for the last `n` days (oldest first, today last).
export function buildSeries(n, workouts, steps, today = new Date()) {
  const byDay = {};
  for (const w of workouts) {
    const o = (byDay[w.day] = byDay[w.day] || { kcal: 0, minutes: 0, workouts: 0 });
    o.kcal += w.calories;
    o.minutes += w.duration;
    o.workouts += 1;
  }
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(today, -i);
    const key = dateKey(d);
    const w = byDay[key] || { kcal: 0, minutes: 0, workouts: 0 };
    out.push({
      key,
      label: DAY_LETTER[d.getDay()],
      dayOfMonth: d.getDate(),
      steps: steps[key] || 0,
      kcal: w.kcal,
      minutes: w.minutes,
      workouts: w.workouts,
    });
  }
  return out;
}

const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);

export function summarize(series) {
  const totalSteps = sum(series, (d) => d.steps);
  const activeDays = series.filter((d) => d.steps > 0).length;
  let best = null;
  for (const d of series) if (d.steps > 0 && (!best || d.steps > best.steps)) best = d;
  return {
    steps: totalSteps,
    kcal: sum(series, (d) => d.kcal),
    minutes: sum(series, (d) => d.minutes),
    workouts: sum(series, (d) => d.workouts),
    avgSteps: activeDays ? Math.round(totalSteps / activeDays) : 0,
    bestDay: best,
  };
}

// Percentage change of the current window vs the one before it. null if no baseline.
export function percentChange(current, previous) {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

// Days in a row (ending today, or yesterday if today is still empty) with any activity.
export function computeStreak(workouts, steps, today = new Date()) {
  const active = new Set(workouts.map((w) => w.day));
  for (const [k, v] of Object.entries(steps)) if (v > 0) active.add(k);
  let cursor = today;
  if (!active.has(dateKey(cursor))) cursor = addDays(cursor, -1);
  let n = 0;
  while (active.has(dateKey(cursor))) {
    n += 1;
    cursor = addDays(cursor, -1);
  }
  return n;
}

// Group workouts (already newest first) into [{ day, items, kcal }].
export function groupByDay(workouts) {
  const groups = [];
  for (const w of workouts) {
    let g = groups[groups.length - 1];
    if (!g || g.day !== w.day) {
      g = { day: w.day, items: [], kcal: 0 };
      groups.push(g);
    }
    g.items.push(w);
    g.kcal += w.calories;
  }
  return groups;
}

// Sensible daily targets for each onboarding goal.
export const GOAL_PRESETS = {
  active: { label: 'Stay active', hint: 'Walk more, sit less', icon: 'route', accent: 'mint', stepGoal: 8000, kcalGoal: 500, minGoal: 60, weeklyGoal: 5 },
  burn: { label: 'Burn calories', hint: 'Manage your weight', icon: 'flame', accent: 'pink', stepGoal: 10000, kcalGoal: 800, minGoal: 60, weeklyGoal: 5 },
  strength: { label: 'Build strength', hint: 'Lift and tone up', icon: 'dumbbell', accent: 'violet', stepGoal: 6000, kcalGoal: 600, minGoal: 60, weeklyGoal: 4 },
  stamina: { label: 'Improve stamina', hint: 'Go further, longer', icon: 'trend', accent: 'amber', stepGoal: 10000, kcalGoal: 750, minGoal: 90, weeklyGoal: 5 },
};

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Normalize phone numbers so "+91 98765-43210" and "+919876543210" match the same key.
export function normalizePhone(raw) {
  const s = String(raw || '').trim();
  const hasPlus = s.startsWith('+');
  const digits = s.replace(/\D/g, '');
  if (!digits) return '';
  return hasPlus ? `+${digits}` : digits;
}

export function isValidPhone(raw) {
  const digits = normalizePhone(raw).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

// Haversine distance in kilometers between two { latitude, longitude } coordinates.
export function haversineKm(a, b) {
  if (!a || !b) return 0;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatTimer(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatPace(totalSeconds, km) {
  if (!km || km < 0.02 || totalSeconds < 1) return "--'--\" /km";
  const secPerKm = Math.round(totalSeconds / km);
  const m = Math.floor(secPerKm / 60);
  const s = String(secPerKm % 60).padStart(2, '0');
  return `${m}'${s}" /km`;
}
