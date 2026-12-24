import React, { useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import Glass from '../components/Glass';
import RouteMap from '../components/RouteMap';
import T from '../components/T';
import Screen from '../components/Screen';
import { Chip, Header, IconBadge } from '../components/Controls';
import { useApp } from '../store';
import { typeInfo } from '../theme';
import { fmtNum, friendlyDay, groupByDay, timeLabel } from '../utils';

const FILTERS = ['All', 'Cardio', 'Strength', 'Yoga'];

export default function History() {
  const { workouts, deleteWorkout, theme: t } = useApp();
  const [filter, setFilter] = useState('All');

  const groups = useMemo(
    () => groupByDay(workouts.filter((w) => filter === 'All' || typeInfo(w.type).category === filter)),
    [workouts, filter]
  );

  const confirmDelete = (w) =>
    Alert.alert('Delete workout?', `${w.type}, ${w.duration} min on ${friendlyDay(w.day)}. This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteWorkout(w.id) },
    ]);

  return (
    <Screen>
      <Header sub="All workouts" title="History" />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} active={f === filter} onPress={() => setFilter(f)} />
        ))}
      </View>

      {groups.length === 0 && (
        <Glass radius={26} contentStyle={{ padding: 24, alignItems: 'center', gap: 8 }}>
          <T w={700} size={16}>
            {workouts.length === 0 ? 'No workouts yet' : `No ${filter.toLowerCase()} workouts`}
          </T>
          <T w={500} size={13} sub style={{ textAlign: 'center', lineHeight: 18 }}>
            {workouts.length === 0 ? 'Tap the + button to log your first one.' : 'Try another filter.'}
          </T>
        </Glass>
      )}

      {groups.map((g) => (
        <View key={g.day} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T w={700} size={15}>
              {friendlyDay(g.day)}
            </T>
            <T w={600} size={12} sub>
              {fmtNum(g.kcal)} kcal
            </T>
          </View>
          {g.items.map((w) => {
            const info = typeInfo(w.type);
            return (
              <Pressable
                key={w.id}
                accessibilityRole="button"
                accessibilityLabel={`${w.type}, ${w.duration} minutes, ${w.calories} calories. Double tap to delete.`}
                onPress={() => confirmDelete(w)}
                style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
              >
                <Glass radius={22} contentStyle={{ minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
                  <IconBadge icon={info.icon} accent={info.accent} size={44} />
                  <View style={{ flex: 1 }}>
                    <T w={700} size={15}>
                      {w.type}
                    </T>
                    <T w={500} size={13} sub>
                      {w.duration} min{w.distanceKm > 0 ? ` · ${w.distanceKm.toFixed(2)} km` : ''} · {timeLabel(w.startedAt)}
                    </T>
                  </View>
                  {w.route && w.route.length >= 2 && <RouteMap points={w.route} height={46} compact />}
                  <T w={800} size={15}>
                    {fmtNum(w.calories)} kcal
                  </T>
                </Glass>
              </Pressable>
            );
          })}
        </View>
      ))}

      {workouts.length > 0 && (
        <T w={500} size={12} sub style={{ textAlign: 'center' }}>
          Tap a workout to delete it
        </T>
      )}
    </Screen>
  );
}
