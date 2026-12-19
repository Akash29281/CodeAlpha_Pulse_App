import React, { useState } from 'react';
import { View } from 'react-native';
import Slider from '@react-native-community/slider';
import Glass from '../components/Glass';
import T from '../components/T';
import Screen, { Footer } from '../components/Screen';
import { Header, PrimaryButton } from '../components/Controls';
import { useApp } from '../store';
import { fmtNum } from '../utils';

const FIELDS = [
  { key: 'stepGoal', label: 'Steps', unit: 'steps', min: 2000, max: 20000, step: 500 },
  { key: 'kcalGoal', label: 'Calories burned', unit: 'kcal', min: 200, max: 1500, step: 50 },
  { key: 'minGoal', label: 'Active time', unit: 'min', min: 10, max: 180, step: 5 },
  { key: 'weeklyGoal', label: 'Workouts per week', unit: 'days', min: 1, max: 7, step: 1 },
];

export default function Goals({ nav }) {
  const { theme: t, settings, updateSettings } = useApp();
  const [vals, setVals] = useState({
    stepGoal: settings.stepGoal,
    kcalGoal: settings.kcalGoal,
    minGoal: settings.minGoal,
    weeklyGoal: settings.weeklyGoal,
  });

  const save = async () => {
    await updateSettings(vals);
    nav.back();
  };

  return (
    <Screen
      footer={
        <Footer>
          <PrimaryButton label="Save goals" onPress={save} />
        </Footer>
      }
    >
      <Header sub="Targets" title="Daily goals" onBack={() => nav.back()} />
      {FIELDS.map((f) => (
        <Glass key={f.key} radius={26} contentStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <T w={700} size={14}>
              {f.label}
            </T>
            <T w={800} size={24} style={{ letterSpacing: -0.5 }}>
              {fmtNum(vals[f.key])}{' '}
              <T w={600} size={12} sub>
                {f.unit}
              </T>
            </T>
          </View>
          <Slider
            accessibilityLabel={f.label}
            style={{ height: 36, marginHorizontal: -8 }}
            minimumValue={f.min}
            maximumValue={f.max}
            step={f.step}
            value={vals[f.key]}
            onValueChange={(v) => setVals((p) => ({ ...p, [f.key]: v }))}
            minimumTrackTintColor={t.primary}
            maximumTrackTintColor={t.track}
            thumbTintColor={t.primary}
          />
        </Glass>
      ))}
    </Screen>
  );
}
