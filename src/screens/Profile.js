import React, { useState } from 'react';
import { Alert, Image, Platform, Pressable, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import Glass from '../components/Glass';
import Icon from '../components/Icon';
import T from '../components/T';
import Screen from '../components/Screen';
import { Header, IconBadge, Toggle } from '../components/Controls';
import { useApp } from '../store';
import { FONT } from '../theme';
import { GOAL_PRESETS, fmtNum } from '../utils';

function Row({ icon, accent, label, value, onPress, right, danger, last }) {
  const t = useApp().theme;
  const inner = (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.divider }}>
      {danger ? (
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.dangerBg, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={16} color={t.danger} stroke={2} />
        </View>
      ) : (
        <IconBadge icon={icon} accent={accent} size={32} />
      )}
      <T w={600} size={15} color={danger ? t.danger : undefined} style={{ flex: 1 }}>
        {label}
      </T>
      {!!value && (
        <T w={500} size={13} sub>
          {value}
        </T>
      )}
      {right}
      {onPress && !right && <Icon name="chevron" size={16} color={t.sub} stroke={2} />}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
      {inner}
    </Pressable>
  );
}

export default function Profile({ nav }) {
  const { theme: t, isDark, settings, updateSettings, syncNow, signOut, exportData, clearAll } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(settings.name);
  const [syncing, setSyncing] = useState(false);

  const preset = GOAL_PRESETS[settings.goalKey];
  const initial = (settings.name || '?').trim().charAt(0).toUpperCase();

  const commitName = async () => {
    await updateSettings({ name: name.trim() });
    setEditing(false);
  };

  const savePickedAsset = async (result) => {
    if (result.canceled || !result.assets || !result.assets[0]) return;
    const asset = result.assets[0];
    const uri = asset.base64
      ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
      : asset.uri;
    if (uri) await updateSettings({ avatar: uri });
  };

  const pickFromLibrary = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow photo library access to choose a profile image.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });
      await savePickedAsset(result);
    } catch (e) {
      Alert.alert('Could not pick image', 'Please try again.');
    }
  };

  const takePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow camera access to take a profile photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });
      await savePickedAsset(result);
    } catch (e) {
      Alert.alert('Could not take photo', 'Please try again.');
    }
  };

  const removePhoto = () => updateSettings({ avatar: '' });

  const onAvatarPress = () => {
    if (Platform.OS === 'web') {
      pickFromLibrary();
      return;
    }
    const buttons = [
      { text: 'Choose from library', onPress: pickFromLibrary },
      { text: 'Take a photo', onPress: takePhoto },
    ];
    if (settings.avatar) {
      buttons.push({ text: 'Remove photo', style: 'destructive', onPress: removePhoto });
    }
    buttons.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert('Profile photo', 'Choose how you want to set your profile picture.', buttons);
  };

  const confirmClear = () =>
    Alert.alert('Clear all data?', 'This deletes every workout, step count and setting on this device. It can\'t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear everything', style: 'destructive', onPress: () => clearAll() },
    ]);

  const doExport = async () => {
    try {
      await exportData();
    } catch (e) {
      Alert.alert('Could not export', 'Sharing your data failed. Please try again.');
    }
  };

  const doSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await syncNow();
      if (res.ok) {
        Alert.alert('Synced', `Your data is synced with ${settings.phone}.`);
      }
    } catch (e) {
      Alert.alert('Sync failed', 'Could not sync your data right now.');
    } finally {
      setSyncing(false);
    }
  };

  const confirmSignOut = () =>
    Alert.alert(
      'Sign out?',
      `Your data remains synced to ${settings.phone}. Sign back in with the same number any time to restore it.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            nav.reset('splash');
          },
        },
      ]
    );

  const syncLabel = syncing
    ? 'Syncing...'
    : settings.lastSyncedAt
      ? `Synced ${new Date(settings.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : 'Auto-sync on';

  return (
    <Screen>
      <Header sub="Your account" title="Profile" />

      <Glass radius={30} intensity={30} contentStyle={{ minHeight: 112, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 16 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={settings.avatar ? 'Change profile photo' : 'Add profile photo'}
          onPress={onAvatarPress}
          style={({ pressed }) => ({ position: 'relative', opacity: pressed ? 0.85 : 1 })}
        >
          {settings.avatar ? (
            <Image source={{ uri: settings.avatar }} style={{ width: 64, height: 64, borderRadius: 32 }} />
          ) : (
            <LinearGradient colors={[t.ring[0], t.ring[1], t.ring[2]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' }}>
              {settings.name ? (
                <T w={800} size={26} color="#fff">
                  {initial}
                </T>
              ) : (
                <Icon name="user" size={30} color="#fff" />
              )}
            </LinearGradient>
          )}
          <View
            style={{
              position: 'absolute',
              right: -2,
              bottom: -2,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: t.primary,
              borderWidth: 2,
              borderColor: t.glassStrong,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="camera" size={12} color="#fff" stroke={2.2} />
          </View>
        </Pressable>
        <View style={{ flex: 1 }}>
          {editing ? (
            <TextInput
              accessibilityLabel="Your name"
              autoFocus
              value={name}
              onChangeText={setName}
              onSubmitEditing={commitName}
              maxLength={30}
              placeholder="Your name"
              placeholderTextColor={t.sub}
              returnKeyType="done"
              style={{ fontFamily: FONT[800], fontSize: 20, color: t.text, padding: 0, borderBottomWidth: 1, borderBottomColor: t.primary }}
            />
          ) : (
            <T w={800} size={20} numberOfLines={1} style={{ letterSpacing: -0.3 }}>
              {settings.name || 'Add your name'}
            </T>
          )}
          <T w={500} size={13} sub>
            Goal: {preset ? preset.label.toLowerCase() : 'not set'}
          </T>
          {!!settings.avatar && (
            <Pressable accessibilityRole="button" onPress={removePhoto} style={{ alignSelf: 'flex-start', marginTop: 4 }}>
              <T w={600} size={12} color={t.danger}>
                Remove photo
              </T>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={editing ? commitName : () => { setName(settings.name); setEditing(true); }}
          style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, justifyContent: 'center', borderWidth: 1, borderColor: t.chipActiveBorder, backgroundColor: t.glassStrong }}
        >
          <T w={700} size={13} color={t.chipActiveFg}>
            {editing ? 'Save' : 'Edit'}
          </T>
        </Pressable>
      </Glass>

      <Glass radius={26}>
        <Row icon="target" accent="violet" label="Daily goals" value={`${fmtNum(settings.stepGoal)} steps`} onPress={() => nav.go('goals')} />
        <Row
          icon="moon"
          accent="amber"
          label="Dark appearance"
          last
          right={<Toggle label="Dark appearance" value={isDark} onChange={(v) => updateSettings({ theme: v ? 'dark' : 'light' })} />}
        />
      </Glass>

      <Glass radius={26}>
        {settings.phone ? (
          <>
            <Row icon="phone" accent="mint" label="Phone number" value={settings.phone} onPress={() => nav.go('login')} />
            <Row icon="sync" accent="violet" label="Sync with phone" value={syncLabel} onPress={doSync} />
            <Row icon="logout" accent="amber" label="Sign out" onPress={confirmSignOut} last />
          </>
        ) : (
          <Row icon="phone" accent="mint" label="Sign in with phone" value="Sync & backup" onPress={() => nav.go('login')} last />
        )}
      </Glass>

      <Glass radius={26}>
        <Row icon="download" accent="violet" label="Export my data" onPress={doExport} />
        <Row icon="trash" danger label="Clear all data" onPress={confirmClear} last />
      </Glass>

      <T w={500} size={12} sub style={{ textAlign: 'center' }}>
        Pulse 1.0 · Data is stored on this device
      </T>
    </Screen>
  );
}
