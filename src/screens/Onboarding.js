import React, { useState } from 'react';
import { Pressable, TextInput, View, useWindowDimensions } from 'react-native';
import Glass from '../components/Glass';
import Icon from '../components/Icon';
import T from '../components/T';
import Screen, { Footer } from '../components/Screen';
import { IconBadge, IconButton, PrimaryButton } from '../components/Controls';
import { useApp } from '../store';
import { FONT } from '../theme';
import { GOAL_PRESETS, fmtNum } from '../utils';

const STEPS = 3;

export default function Onboarding({ nav }) {
  const { theme: t, settings, updateSettings } = useApp();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(settings.name || '');
  const [nameError, setNameError] = useState(false);
  const [goalKey, setGoalKey] = useState(settings.goalKey || 'stamina');
  const preset = GOAL_PRESETS[goalKey];
  const cardW = (width - 40 - 14) / 2;

  const finish = async (key = goalKey) => {
    const p = GOAL_PRESETS[key];
    await updateSettings({
      name: name.trim(),
      goalKey: key,
      stepGoal: p.stepGoal,
      kcalGoal: p.kcalGoal,
      minGoal: p.minGoal,
      weeklyGoal: p.weeklyGoal,
      onboarded: true,
    });
    nav.reset('home');
  };

    const next = () => {
    // Step 1 needs a name before moving on
    if (step === 1 && !name.trim()) {
      setNameError(true);
      return;
    }
    if (step < STEPS) setStep(step + 1);
    else finish();
  };

  return (
    <Screen
      footer={
        <Footer>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {step > 1 && <IconButton icon="back" label="Back" size={56} onPress={() => setStep(step - 1)} />}
            <PrimaryButton label={step === STEPS ? 'Finish' : 'Continue'} onPress={next} style={{ flex: 1 }} />
          </View>
        </Footer>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 48 }}>
        <View accessible accessibilityLabel={`Step ${step} of ${STEPS}`} style={{ flexDirection: 'row', gap: 6 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ width: 24, height: 6, borderRadius: 3, backgroundColor: i <= step ? t.primary : t.track }} />
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => finish()} style={{ height: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
          <T w={700} size={14} color={t.chipActiveFg}>
            Skip
          </T>
        </Pressable>
      </View>

      {step === 1 && (
        <View style={{ gap: 24 }}>
          <View style={{ gap: 8 }}>
            <T w={600} size={13} sub>
              Step 1 of 3
            </T>
            <T w={800} size={32} style={{ letterSpacing: -1, lineHeight: 38 }}>
              What should we call you?
            </T>
            <T w={500} size={15} sub style={{ lineHeight: 22 }}>
              Just a first name is fine. It stays on your phone.
            </T>
          </View>
          <Glass radius={24} contentStyle={{ paddingHorizontal: 18, height: 64, justifyContent: 'center' }}>
            <TextInput
              accessibilityLabel="Your name"
              value={name}
                onChangeText={(v) => {
                setName(v);
                if (nameError) setNameError(false);
              }}
              placeholder="Your name"
              placeholderTextColor={t.sub}
              maxLength={30}
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={next}
              style={{ fontFamily: FONT[700], fontSize: 20, color: t.text, paddingVertical: 0 }}
            />
          </Glass>
            {nameError && (
            <T w={600} size={13} color={t.danger} accessibilityLiveRegion="polite" style={{ marginTop: -14 }}>
              Please enter your name to continue
            </T>
          )}
        </View>
      )}

      {step === 2 && (
        <View style={{ gap: 24 }}>
          <View style={{ gap: 8 }}>
            <T w={600} size={13} sub>
              Step 2 of 3
            </T>
            <T w={800} size={32} style={{ letterSpacing: -1, lineHeight: 38 }}>
              What's your main goal?
            </T>
            <T w={500} size={15} sub style={{ lineHeight: 22 }}>
              We'll suggest daily targets that fit you. You can change them any time.
            </T>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {Object.entries(GOAL_PRESETS).map(([key, g]) => {
              const on = key === goalKey;
              return (
                <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setGoalKey(key)}>
                  <Glass
                    radius={28}
                    strong={on}
                    style={{ width: cardW, height: 140, borderWidth: on ? 2 : 0, borderColor: t.primary }}
                    contentStyle={{ height: 136, padding: 16, justifyContent: 'space-between' }}
                  >
                    <IconBadge icon={g.icon} accent={g.accent} />
                    <View>
                      <T w={700} size={16}>
                        {g.label}
                      </T>
                      <T w={500} size={12} sub>
                        {g.hint}
                      </T>
                    </View>
                    {on && (
                      <View style={{ position: 'absolute', right: 14, top: 14, width: 24, height: 24, borderRadius: 12, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="check" size={14} color="#fff" stroke={3} />
                      </View>
                    )}
                  </Glass>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {step === 3 && (
        <View style={{ gap: 24 }}>
          <View style={{ gap: 8 }}>
            <T w={600} size={13} sub>
              Step 3 of 3
            </T>
            <T w={800} size={32} style={{ letterSpacing: -1, lineHeight: 38 }}>
              Your daily targets
            </T>
            <T w={500} size={15} sub style={{ lineHeight: 22 }}>
              Based on "{preset.label}". Change them any time under Profile, then Daily goals.
            </T>
          </View>
          <Glass radius={26} contentStyle={{ paddingHorizontal: 18 }}>
            {[
              ['Steps', `${fmtNum(preset.stepGoal)}`, 'steps'],
              ['Calories burned', `${fmtNum(preset.kcalGoal)}`, 'kcal'],
              ['Active time', `${preset.minGoal}`, 'min'],
              ['Workouts per week', `${preset.weeklyGoal}`, 'days'],
            ].map(([label, value, unit], i, arr) => (
              <View
                key={label}
                style={{ height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: i < arr.length - 1 ? 1 : 0, borderBottomColor: t.divider }}
              >
                <T w={600} size={15}>
                  {label}
                </T>
                <T w={800} size={20}>
                  {value}{' '}
                  <T w={600} size={12} sub>
                    {unit}
                  </T>
                </T>
              </View>
            ))}
          </Glass>
        </View>
      )}
    </Screen>
  );
}
