import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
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
  const { theme: t, isDark, settings, updateSettings, exportData, clearAll } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(settings.name);

  const preset = GOAL_PRESETS[settings.goalKey];
  const initial = (settings.name || '?').trim().charAt(0).toUpperCase();

  const commitName = async () => {
    await updateSettings({ name: name.trim() });
    setEditing(false);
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

  return (
    <Screen>
      <Header sub="Your account" title="Profile" />

      <Glass radius={30} intensity={30} contentStyle={{ minHeight: 112, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 16 }}>
        <LinearGradient colors={[t.ring[0], t.ring[1], t.ring[2]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' }}>
          {settings.name ? (
            <T w={800} size={26} color="#fff">
              {initial}
            </T>
          ) : (
            <Icon name="user" size={30} color="#fff" />
          )}
        </LinearGradient>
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
        
        <Row icon="download" accent="violet" label="Export my data" onPress={doExport} />
        <Row icon="trash" danger label="Clear all data" onPress={confirmClear} last />
      </Glass>

      <T w={500} size={12} sub style={{ textAlign: 'center' }}>
        Pulse 1.0 · Data is stored on this device
      </T>
    </Screen>
  );
}
