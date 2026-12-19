# Pulse - Fitness Tracker

React Native (Expo) app with the Aurora Glass design, a Dark mode option and on-device SQLite storage.

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with the **Expo Go** app (Android or iOS), or press `a` for an Android emulator / `i` for the iOS simulator.

## What's in the app

| Screen | What it does |
| --- | --- |
| Splash and Onboarding | Name, main goal, suggested daily targets. Returning users skip straight to Home. |
| Home | Steps ring, calories / active minutes / distance cards, 7-day chart, streak. |
| Log (the + button) | Log a workout (type, duration, calories or an automatic estimate, today or yesterday) and add steps. |
| Progress | Week / Month toggle, steps chart with goal line, totals, comparison with the previous period. |
| History | Workouts grouped by day, filters, tap a workout to delete it. |
| Daily goals | Sliders for steps, calories, active time and workouts per week. |
| Profile | Edit name, Dark appearance switch, export data (share as JSON), clear all data. |

## Project structure

```
App.js                 root, simple state-based navigation, Android back button
src/theme.js           light + dark design tokens, workout types
src/db.js              SQLite schema and queries (expo-sqlite)
src/store.js           app state (React context) and actions
src/utils.js           pure helpers: dates, weekly series, streaks, calorie estimate
src/components/        Glass, Ring, BarChart, TabBar, controls
src/screens/           one file per screen
tests/utils.test.js    unit tests for the helpers (npx tsx tests/utils.test.js)
```

## Data model (SQLite, file `pulse.db`)

- `workouts(id, type, duration_min, calories, day, started_at)`
- `steps(day, count)` - one row per day, entries are added together
- `settings(key, value)` - goals, name, theme, onboarding flag (JSON values)

## Good to know

- Steps are entered by hand for now. Automatic counting would use `expo-sensors` (Pedometer).
- Distance on Home is an estimate from steps (about 0.78 m per step).
- Calories left empty are estimated from the workout type, duration and a 70 kg body weight.
- Daily reminders are not built yet (they need `expo-notifications`).
- Firebase sync is not included: everything is stored on the device.
