import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { haversineKm } from './utils';

export const LOCATION_TASK = 'pulse-background-location';

let listeners = new Set();
let activePoints = [];
let activeDistanceKm = 0;

function ingestLocations(locations) {
  if (!locations || !locations.length) return;
  let changed = false;
  for (const loc of locations) {
    const coords = loc?.coords;
    if (!coords) continue;
    if (coords.accuracy && coords.accuracy > 35) continue;
    const pt = { latitude: coords.latitude, longitude: coords.longitude };
    const prev = activePoints[activePoints.length - 1];
    if (prev) {
      const deltaKm = haversineKm(prev, pt);
      if (deltaKm < 0.003 || deltaKm >= 0.5) continue;
      activeDistanceKm += deltaKm;
    }
    activePoints.push(pt);
    changed = true;
  }
  if (changed) {
    const snapshot = { points: [...activePoints], distanceKm: activeDistanceKm };
    listeners.forEach((fn) => fn(snapshot));
  }
}

if (!TaskManager.isTaskDefined(LOCATION_TASK)) {
  TaskManager.defineTask(LOCATION_TASK, ({ data, error }) => {
    if (error) return;
    if (data?.locations) {
      ingestLocations(data.locations);
    }
  });
}

export function subscribeRouteUpdates(fn) {
  listeners.add(fn);
  fn({ points: [...activePoints], distanceKm: activeDistanceKm });
  return () => listeners.delete(fn);
}

export function resetRouteBuffer() {
  activePoints = [];
  activeDistanceKm = 0;
  listeners.forEach((fn) => fn({ points: [], distanceKm: 0 }));
}

export function pushForegroundLocation(coords) {
  ingestLocations([{ coords }]);
}

export async function startBackgroundLocation() {
  try {
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (!bg.granted) return false;
    const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
    if (!started) {
      await Location.startLocationUpdatesAsync(LOCATION_TASK, {
        accuracy: Location.Accuracy.High,
        timeInterval: 2000,
        distanceInterval: 5,
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: 'Pulse is tracking your workout',
          notificationBody: 'GPS route and pace tracking active in background.',
          notificationColor: '#7C3AED',
        },
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function stopBackgroundLocation() {
  try {
    const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
    if (started) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK);
    }
  } catch {
    /* ignore */
  }
}
