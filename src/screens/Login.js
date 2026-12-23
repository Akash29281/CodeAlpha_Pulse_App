import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import Glass from '../components/Glass';
import T from '../components/T';
import Screen, { Footer } from '../components/Screen';
import { IconBadge, IconButton, PrimaryButton } from '../components/Controls';
import { useApp } from '../store';
import { FONT } from '../theme';
import { isValidPhone, normalizePhone } from '../utils';

function makeOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default function Login({ nav }) {
  const { theme: t, settings, loginWithPhone } = useApp();
  const [phone, setPhone] = useState(settings.phone || '');
  const [otpSent, setOtpSent] = useState(false);
  const [expectedOtp, setExpectedOtp] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const goBack = () => {
    if (otpSent) {
      setOtpSent(false);
      setOtp('');
      setError('');
      return;
    }
    if (settings.onboarded) nav.back();
    else nav.go('splash');
  };

  const sendOtp = () => {
    if (!isValidPhone(phone)) {
      setError('Enter a valid phone number (at least 10 digits)');
      return;
    }
    setError('');
    setExpectedOtp(makeOtp());
    setOtp('');
    setOtpSent(true);
  };

  const verifyOtp = async () => {
    if (otp.trim() !== expectedOtp) {
      setError('Incorrect verification code. Please check and try again.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const res = await loginWithPhone(phone);
      if (res.restored && res.onboarded) {
        Alert.alert(
          'Welcome back',
          `Synced ${res.workoutsCount} workout${res.workoutsCount === 1 ? '' : 's'} and your profile for ${normalizePhone(phone)}.`
        );
        nav.reset('home');
      } else if (res.onboarded) {
        nav.reset('home');
      } else {
        nav.go('onboarding');
      }
    } catch (e) {
      setError('Could not sign in right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      footer={
        <Footer>
          <PrimaryButton
            label={otpSent ? (busy ? 'Syncing...' : 'Verify & Sign In') : 'Send OTP'}
            disabled={busy}
            onPress={otpSent ? verifyOtp : sendOtp}
          />
        </Footer>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 48 }}>
        <IconButton icon="back" label="Back" onPress={goBack} />
        <T w={600} size={13} sub>
          {otpSent ? 'Step 2 of 2' : 'Step 1 of 2'}
        </T>
      </View>

      <View style={{ gap: 22 }}>
        <View style={{ gap: 10 }}>
          <IconBadge icon="phone" accent="violet" size={48} />
          <T w={800} size={30} style={{ letterSpacing: -0.9, lineHeight: 36 }}>
            {otpSent ? 'Verify your number' : 'Sign in with phone'}
          </T>
          <T w={500} size={15} sub style={{ lineHeight: 22 }}>
            {otpSent
              ? `Enter the 6-digit code for ${normalizePhone(phone)}. Your workouts, steps, and profile will stay synced to this number.`
              : 'Use your phone number to back up and automatically sync your fitness data. Existing numbers restore automatically.'}
          </T>
        </View>

        {!otpSent ? (
          <Glass radius={24} contentStyle={{ paddingHorizontal: 18, height: 64, justifyContent: 'center' }}>
            <TextInput
              accessibilityLabel="Phone number"
              value={phone}
              onChangeText={(v) => {
                setPhone(v);
                if (error) setError('');
              }}
              placeholder="+91 98765 43210"
              placeholderTextColor={t.sub}
              keyboardType="phone-pad"
              maxLength={20}
              returnKeyType="done"
              onSubmitEditing={sendOtp}
              style={{ fontFamily: FONT[700], fontSize: 20, color: t.text, paddingVertical: 0 }}
            />
          </Glass>
        ) : (
          <View style={{ gap: 12 }}>
            <Glass radius={24} contentStyle={{ paddingHorizontal: 18, height: 64, justifyContent: 'center' }}>
              <TextInput
                accessibilityLabel="Verification code"
                autoFocus
                value={otp}
                onChangeText={(v) => {
                  setOtp(v.replace(/\D/g, ''));
                  if (error) setError('');
                }}
                placeholder="6-digit code"
                placeholderTextColor={t.sub}
                keyboardType="number-pad"
                maxLength={6}
                returnKeyType="done"
                onSubmitEditing={verifyOtp}
                style={{ fontFamily: FONT[800], fontSize: 22, letterSpacing: 6, color: t.text, paddingVertical: 0 }}
              />
            </Glass>

            <Glass radius={18} contentStyle={{ paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <T w={600} size={13} sub>
                Verification code: <T w={800} size={13} color={t.primary}>{expectedOtp}</T>
              </T>
              <Pressable accessibilityRole="button" onPress={sendOtp}>
                <T w={700} size={13} color={t.chipActiveFg}>
                  Resend
                </T>
              </Pressable>
            </Glass>
          </View>
        )}

        {!!error && (
          <T w={600} size={13} color={t.danger} accessibilityLiveRegion="polite">
            {error}
          </T>
        )}
      </View>
    </Screen>
  );
}
