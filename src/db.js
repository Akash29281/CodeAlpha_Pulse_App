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
          started_at TEXT NOT NULL,    -- ISO timestamp
          distance_km REAL DEFAULT 0,
          route TEXT DEFAULT ''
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
        CREATE TABLE IF NOT EXISTS sync_accounts (
          phone TEXT PRIMARY KEY,
          payload TEXT NOT NULL,       -- JSON snapshot of settings, workouts, steps
          updated_at TEXT NOT NULL     -- ISO timestamp
        );
      `);
      try {
        await db.execAsync('ALTER TABLE workouts ADD COLUMN distance_km REAL DEFAULT 0;');
      } catch {}
      try {
        await db.execAsync("ALTER TABLE workouts ADD COLUMN route TEXT DEFAULT '';");
      } catch {}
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
  const rows = await db.getAllAsync(
    'SELECT id, type, duration_min AS duration, calories, day, started_at AS startedAt, COALESCE(distance_km, 0) AS distanceKm, COALESCE(route, \'\') AS route FROM workouts ORDER BY started_at DESC'
  );
  return rows.map((r) => {
    let parsedRoute = [];
    if (r.route) {
      try {
        parsedRoute = JSON.parse(r.route);
      } catch {}
    }
    return { ...r, route: Array.isArray(parsedRoute) ? parsedRoute : [] };
  });
}

export async function insertWorkout({ type, duration, calories, day, startedAt, distanceKm = 0, route = [] }) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO workouts (type, duration_min, calories, day, started_at, distance_km, route) VALUES (?, ?, ?, ?, ?, ?, ?)',
    type,
    duration,
    calories,
    day,
    startedAt,
    distanceKm || 0,
    route && route.length ? JSON.stringify(route) : ''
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

// ---- sync accounts --------------------------------------------------------
export async function getSyncedAccount(phone) {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT phone, payload, updated_at AS updatedAt FROM sync_accounts WHERE phone = ?',
    phone
  );
  if (!row) return null;
  try {
    return { phone: row.phone, payload: JSON.parse(row.payload), updatedAt: row.updatedAt };
  } catch {
    return null;
  }
}

export async function saveSyncedAccount(phone, payload, updatedAt) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO sync_accounts (phone, payload, updated_at) VALUES (?, ?, ?)',
    phone,
    JSON.stringify(payload),
    updatedAt
  );
}

export async function replaceActiveData({ settings = {}, workouts = [], steps = {} }) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM workouts; DELETE FROM steps; DELETE FROM settings;');
    for (const [k, v] of Object.entries(settings)) {
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        k,
        JSON.stringify(v)
      );
    }
    for (const w of workouts) {
      await db.runAsync(
        'INSERT INTO workouts (type, duration_min, calories, day, started_at, distance_km, route) VALUES (?, ?, ?, ?, ?, ?, ?)',
        w.type,
        w.duration,
        w.calories,
        w.day,
        w.startedAt,
        w.distanceKm || 0,
        w.route && w.route.length ? JSON.stringify(w.route) : ''
      );
    }
    for (const [day, count] of Object.entries(steps)) {
      await db.runAsync('INSERT INTO steps (day, count) VALUES (?, ?)', day, count);
    }
  });
}

// ---- reset ----------------------------------------------------------------
export async function clearSessionData() {
  const db = await getDb();
  await db.execAsync('DELETE FROM workouts; DELETE FROM steps; DELETE FROM settings;');
}

export async function clearEverything() {
  const db = await getDb();
  await db.execAsync('DELETE FROM workouts; DELETE FROM steps; DELETE FROM settings; DELETE FROM sync_accounts;');
}
