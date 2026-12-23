import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View, useWindowDimensions } from 'react-native';
import Glass from '../components/Glass';
import Icon from '../components/Icon';
import T from '../components/T';
import Screen, { Footer } from '../components/Screen';
import { IconBadge, IconButton, PrimaryButton } from '../components/Controls';
import { useApp } from '../store';
import { FONT } from '../theme';
import { GOAL_PRESETS, isValidPhone, normalizePhone } from '../utils';

const STEPS = 3;

export default function Onboarding({ nav }) {
  const { theme: t, settings, updateSettings, loginWithPhone } = useApp();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(settings.name || '');
  const [nameError, setNameError] = useState(false);
  const [phone, setPhone] = useState(settings.phone || '');
  const [phoneError, setPhoneError] = useState('');
  const [busy, setBusy] = useState(false);
  const [goalKey, setGoalKey] = useState(settings.goalKey || 'stamina');
  const cardW = (width - 40 - 14) / 2;

  const finish = async (key = goalKey) => {
    const p = GOAL_PRESETS[key];
    await updateSettings({
      name: name.trim(),
      phone: isValidPhone(phone) ? normalizePhone(phone) : settings.phone || '',
      goalKey: key,
      stepGoal: p.stepGoal,
      kcalGoal: p.kcalGoal,
      minGoal: p.minGoal,
      weeklyGoal: p.weeklyGoal,
      onboarded: true,
    });
    nav.reset('home');
  };

  const next = async () => {
    if (step === 1) {
      if (!name.trim()) {
        setNameError(true);
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!isValidPhone(phone)) {
        setPhoneError('Please enter a valid phone number (at least 10 digits)');
        return;
      }
      setPhoneError('');
      setBusy(true);
      try {
        const res = await loginWithPhone(phone);
        if (res.restored && res.onboarded) {
          Alert.alert(
            'Welcome back',
            `Synced ${res.workoutsCount} workout${res.workoutsCount === 1 ? '' : 's'} and your profile for ${normalizePhone(phone)}.`
          );
          nav.reset('home');
          return;
        }
        setStep(3);
      } catch (e) {
        setPhoneError('Could not sync this number right now. Please try again.');
      } finally {
        setBusy(false);
      }
      return;
    }

    await finish();
  };

  return (
    <Screen
      footer={
        <Footer>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {step > 1 && <IconButton icon="back" label="Back" size={56} onPress={() => setStep(step - 1)} />}
            <PrimaryButton label={busy ? 'Syncing...' : 'Continue'} disabled={busy} onPress={next} style={{ flex: 1 }} />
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
              Just a first name is fine. It stays synced to your account.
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
              What's your phone number?
            </T>
            <T w={500} size={15} sub style={{ lineHeight: 22 }}>
              Your workouts, steps, and goals stay synced to this number. Existing numbers restore automatically.
            </T>
          </View>
          <Glass radius={24} contentStyle={{ paddingHorizontal: 18, height: 64, justifyContent: 'center' }}>
            <TextInput
              accessibilityLabel="Your Number"
              autoFocus
              value={phone}
              onChangeText={(v) => {
                setPhone(v);
                if (phoneError) setPhoneError('');
              }}
              placeholder="Your Number"
              placeholderTextColor={t.sub}
              keyboardType="phone-pad"
              maxLength={20}
              returnKeyType="next"
              onSubmitEditing={next}
              style={{ fontFamily: FONT[700], fontSize: 20, color: t.text, paddingVertical: 0 }}
            />
          </Glass>
          {!!phoneError && (
            <T w={600} size={13} color={t.danger} accessibilityLiveRegion="polite" style={{ marginTop: -14 }}>
              {phoneError}
            </T>
          )}
        </View>
      )}

      {step === 3 && (
        <View style={{ gap: 24 }}>
          <View style={{ gap: 8 }}>
            <T w={600} size={13} sub>
              Step 3 of 3
            </T>
            <T w={800} size={32} style={{ letterSpacing: -1, lineHeight: 38 }}>
              What's your main goal?
            </T>
            <T w={500} size={15} sub style={{ lineHeight: 22 }}>
              We'll set daily targets that fit you. You can change them any time.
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
    </Screen>
  );
}
