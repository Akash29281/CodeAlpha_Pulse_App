import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Glass from './Glass';
import Icon from './Icon';
import T from './T';
import { useTheme } from '../store';

const press = ({ pressed }) => ({ opacity: pressed ? 0.8 : 1 });

export function IconButton({ icon, label, onPress, size = 48, iconSize = 22 }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={press} hitSlop={4}>
      <Glass radius={size / 2} style={{ width: size, height: size }} contentStyle={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={iconSize} color={t.text} />
      </Glass>
    </Pressable>
  );
}

// Small coloured circle with an icon (used on cards and list rows).
export function IconBadge({ icon, accent = 'violet', size = 40 }) {
  const t = useTheme();
  const a = t.accent[accent];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: a.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={Math.round(size * 0.5)} color={a.fg} stroke={2} />
    </View>
  );
}

export function Chip({ label, active, onPress }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 40,
          paddingHorizontal: 16,
          borderRadius: 20,
          justifyContent: 'center',
          borderWidth: active ? 2 : 1,
          borderColor: active ? t.chipActiveBorder : t.glassBorder,
          backgroundColor: active ? t.glassStrong : t.glass,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <T w={active ? 700 : 600} size={14} color={active ? t.chipActiveFg : t.text}>
        {label}
      </T>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, disabled, style }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 56,
          borderRadius: 28,
          shadowColor: t.primary,
          shadowOpacity: 0.42,
          shadowRadius: 15,
          shadowOffset: { width: 0, height: 10 },
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={[t.primary, t.primary2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}
      >
        <T w={700} size={16} color={t.onPrimary}>
          {label}
        </T>
      </LinearGradient>
    </Pressable>
  );
}

export function Segmented({ options, value, onChange }) {
  const t = useTheme();
  return (
    <Glass radius={24} intensity={16} style={{ height: 48 }} contentStyle={{ flexDirection: 'row', padding: 4, gap: 4, height: 48 }}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.key)}
            style={{
              flex: 1,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? t.glassStrong : 'transparent',
            }}
          >
            <T w={active ? 800 : 600} size={14} color={active ? t.chipActiveFg : t.sub}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </Glass>
  );
}

export function Toggle({ value, onChange, label }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={{ width: 52, height: 32, borderRadius: 16, padding: 3, justifyContent: 'center', backgroundColor: value ? t.primary : t.switchOff, alignItems: value ? 'flex-end' : 'flex-start' }}
    >
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 3, shadowOffset: { width: 0, height: 2 } }} />
    </Pressable>
  );
}

export function Header({ sub, title, onBack, right }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 14 }}>
      {onBack && <IconButton icon="back" label="Back" onPress={onBack} />}
      <View style={{ flex: 1 }}>
        {!!sub && (
          <T w={600} size={13} sub>
            {sub}
          </T>
        )}
        <T w={800} size={26} style={{ letterSpacing: -0.5, marginTop: 2 }}>
          {title}
        </T>
      </View>
      {right}
    </View>
  );
}
