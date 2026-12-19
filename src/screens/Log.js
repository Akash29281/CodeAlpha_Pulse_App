import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import Glass from '../components/Glass';
import Icon from '../components/Icon';
import T from '../components/T';
import Screen, { Footer } from '../components/Screen';
import { Chip, Header, IconBadge, PrimaryButton, Segmented } from '../components/Controls';
import { useApp } from '../store';
import { FONT, WORKOUT_TYPES } from '../theme';
import { clamp, estimateCalories, fmtNum } from '../utils';

const QUICK = [15, 30, 45, 60];
const digits = (s) => s.replace(/[^0-9]/g, '');

export default function Log({ nav }) {
  const { theme: t, addWorkout, addSteps } = useApp();
  const [type, setType] = useState('Running');
  const [duration, setDuration] = useState(45);
  const [calories, setCalories] = useState('');
  const [daysAgo, setDaysAgo] = useState(0);
  const [stepsText, setStepsText] = useState('');
  const [stepsMsg, setStepsMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const estimate = estimateCalories(type, duration);
  const step = (d) => setDuration((v) => clamp(v + d, 5, 300));

  const save = async () => {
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
          <PrimaryButton label="Save workout" onPress={save} disabled={saving} />
        </Footer>
      }
    >
      <Header sub="New entry" title="Log workout" onBack={() => nav.back()} />

      <View style={{ gap: 10 }}>
        <T w={700} size={14}>
          Exercise type
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {WORKOUT_TYPES.map((w) => (
            <Chip key={w.key} label={w.key} active={w.key === type} onPress={() => setType(w.key)} />
          ))}
        </View>
      </View>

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
    </Screen>
  );
}
