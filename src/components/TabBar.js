
import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Glass from './Glass';
import Icon from './Icon';
import { useTheme } from '../store';

const LEFT = [
  { key: 'home', icon: 'home', label: 'Home' },
  { key: 'progress', icon: 'chart', label: 'Progress' },
];
const RIGHT = [
  { key: 'history', icon: 'calendar', label: 'History' },
  { key: 'profile', icon: 'user', label: 'Profile' },
];

export default function TabBar({ active, onChange, onAdd }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();

  const tab = (item) => {
    const on = item.key === active;
    return (
      <Pressable
        key={item.key}
        accessibilityRole="tab"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: on }}
        onPress={() => onChange(item.key)}
        style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.navActive : 'transparent' }}
      >
        <Icon name={item.icon} size={22} color={on ? t.navActiveFg : t.sub} />
      </Pressable>
    );
  };

  return (
    <View style={{ position: 'absolute', left: 20, right: 20, bottom: Math.max(insets.bottom, 8) + 12, zIndex: 20, elevation: 20 }}>
      <Glass radius={36} intensity={40} bg={t.navBg} style={{ height: 72 }} contentStyle={{ height: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
        {LEFT.map(tab)}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log workout"
          onPress={onAdd}
          style={({ pressed }) => ({
            width: 56,
            height: 56,
            borderRadius: 28,
            shadowColor: t.primary,
            shadowOpacity: 0.45,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 8 },
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <LinearGradient colors={[t.primary, t.primary2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="plus" size={24} color="#fff" stroke={2.2} />
          </LinearGradient>
        </Pressable>
        {RIGHT.map(tab)}
      </Glass>
    </View>
  );
}
