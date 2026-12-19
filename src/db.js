// SQLite storage layer (expo-sqlite). Everything stays on the device.
import * as SQLite from 'expo-sqlite';

let dbPromise = null;

export function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('pulse.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS workouts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL,
          duration_min INTEGER NOT NULL,
          calories INTEGER NOT NULL,
          day TEXT NOT NULL,           -- local date, YYYY-MM-DD
          started_at TEXT NOT NULL     -- ISO timestamp
        );
        CREATE INDEX IF NOT EXISTS idx_workouts_day ON workouts(day);
        CREATE TABLE IF NOT EXISTS steps (
          day TEXT PRIMARY KEY,        -- local date, YYYY-MM-DD
          count INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL          -- JSON encoded
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

// ---- settings -------------------------------------------------------------
export async function loadSettings() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT key, value FROM settings');
  const out = {};
  for (const r of rows) {
    try {
      out[r.key] = JSON.parse(r.value);
    } catch {
      /* ignore corrupt row */
    }
  }
  return out;
}

export async function saveSettings(patch) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const [k, v] of Object.entries(patch)) {
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        k,
        JSON.stringify(v)
      );
    }
  });
}

// ---- workouts -------------------------------------------------------------
export async function listWorkouts() {
  const db = await getDb();
  return db.getAllAsync(
    'SELECT id, type, duration_min AS duration, calories, day, started_at AS startedAt FROM workouts ORDER BY started_at DESC'
  );
}

export async function insertWorkout({ type, duration, calories, day, startedAt }) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO workouts (type, duration_min, calories, day, started_at) VALUES (?, ?, ?, ?, ?)',
    type,
    duration,
    calories,
    day,
    startedAt
  );
}

export async function removeWorkout(id) {
  const db = await getDb();
  await db.runAsync('DELETE FROM workouts WHERE id = ?', id);
}

// ---- steps ----------------------------------------------------------------
export async function listSteps() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT day, count FROM steps');
  const map = {};
  for (const r of rows) map[r.day] = r.count;
  return map;
}

export async function addSteps(day, count) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO steps (day, count) VALUES (?, ?)
     ON CONFLICT(day) DO UPDATE SET count = count + excluded.count`,
    day,
    count
  );
}

// ---- reset ----------------------------------------------------------------
export async function clearEverything() {
  const db = await getDb();
  await db.execAsync('DELETE FROM workouts; DELETE FROM steps; DELETE FROM settings;');
}
