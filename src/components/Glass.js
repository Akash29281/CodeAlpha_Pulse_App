import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../store';

// Frosted-glass surface. `style` is the outer box (size, margin, flex);
// `contentStyle` lays out the children (padding, row direction, gap...).
export default function Glass({ radius = 24, intensity = 25, strong, bg, style, contentStyle, children }) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          borderRadius: radius,
          shadowColor: t.shadow,
          shadowOpacity: t.mode === 'dark' ? 0.35 : 0.16,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 10 },
        },
        style,
      ]}
    >
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: radius,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: t.glassBorder,
            backgroundColor: bg || (strong ? t.glassStrong : t.glass),
          },
        ]}
      >
        {Platform.OS === 'ios' && (
          <BlurView intensity={intensity} tint={t.blurTint} style={StyleSheet.absoluteFill} />
        )}
      </View>
      <View style={contentStyle}>{children}</View>
    </View>
  );
}
