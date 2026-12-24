const assert = require('node:assert/strict');
const u = require('../src/utils');

const today = new Date(2026, 11, 19, 12); // Sat 19 Dec 2026
const k = (n) => u.dateKey(u.addDays(today, -n));

// dates
assert.equal(u.dateKey(today), '2026-12-19');
assert.equal(u.friendlyDay('2026-12-19', today), 'Today');
assert.equal(u.friendlyDay('2026-12-18', today), 'Yesterday');
assert.equal(u.friendlyDay('2026-12-17', today), 'Thu, 17 Dec');
assert.equal(u.longDate(today), 'Saturday, 19 Dec');
assert.equal(u.rangeLabel(7, today), '13 Dec – 19 Dec');
assert.equal(u.fmtNum(10000), '10,000');
assert.equal(u.fmtNum(52620), '52,620');

// calories: running 45 min at 70kg = 9.8*70*0.75 = 514.5 -> 515 (Math.round)
assert.equal(u.estimateCalories('Running', 45), 515);
assert.equal(u.estimateCalories('Yoga', 60), 210);

// series + summary
const workouts = [
  { id: 1, type: 'Running', duration: 45, calories: 320, day: k(0), startedAt: today.toISOString() },
  { id: 2, type: 'Strength', duration: 30, calories: 166, day: k(0), startedAt: today.toISOString() },
  { id: 3, type: 'Cycling', duration: 60, calories: 410, day: k(1), startedAt: today.toISOString() },
];
const steps = { [k(0)]: 7420, [k(1)]: 9000, [k(3)]: 4000 };
const series = u.buildSeries(7, workouts, steps, today);
assert.equal(series.length, 7);
assert.equal(series[6].key, k(0));
assert.equal(series[6].steps, 7420);
assert.equal(series[6].kcal, 486);
assert.equal(series[6].minutes, 75);
assert.equal(series[6].workouts, 2);
assert.equal(series[5].kcal, 410);
const s = u.summarize(series);
assert.equal(s.steps, 20420);
assert.equal(s.workouts, 3);
assert.equal(s.bestDay.key, k(1));
assert.equal(s.avgSteps, Math.round(20420 / 3));

// streak: today + yesterday active, day -2 empty => 2 ; day -3 has steps but chain is broken
assert.equal(u.computeStreak(workouts, steps, today), 2);
// today empty but yesterday active => still counts from yesterday
assert.equal(u.computeStreak(workouts.slice(2), { [k(1)]: 1 }, today), 1);
assert.equal(u.computeStreak([], {}, today), 0);

// percent change
assert.equal(u.percentChange(112, 100), 12);
assert.equal(u.percentChange(50, 100), -50);
assert.equal(u.percentChange(10, 0), null);

// grouping
const g = u.groupByDay(workouts);
assert.equal(g.length, 2);
assert.equal(g[0].kcal, 486);
assert.equal(g[1].items.length, 1);

// phone normalization & validation
assert.equal(u.normalizePhone('+91 98765-43210'), '+919876543210');
assert.equal(u.normalizePhone('98765 43210'), '9876543210');
assert.equal(u.isValidPhone('+91 98765 43210'), true);
assert.equal(u.isValidPhone('12345'), false);

// live tracking helpers
assert.equal(u.formatTimer(65), '01:05');
assert.equal(u.formatTimer(3665), '1:01:05');
assert.equal(u.formatPace(300, 1), '5\'00" /km');
assert.equal(u.formatPace(10, 0), "--'--\" /km");
assert.ok(u.haversineKm({ latitude: 28.6139, longitude: 77.209 }, { latitude: 28.6229, longitude: 77.209 }) > 0.9);

console.log('utils: all assertions passed');
