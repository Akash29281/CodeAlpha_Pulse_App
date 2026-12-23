import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Page shell: safe-area padding + scrolling content over the persistent Backdrop.
// `footer` is pinned to the bottom (e.g. a Save button); `bottomSpace` keeps content clear of it or the TabBar.
export default function Screen({ children, footer, bottomSpace, scroll = true, style }) {
  const insets = useSafeAreaInsets();
  const bottomClip =
    bottomSpace !== undefined
      ? bottomSpace
      : footer
        ? Math.max(insets.bottom, 12) + 76
        : Math.max(insets.bottom, 8) + 92;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: bottomClip }}>
        {scroll ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[{ paddingTop: 16, paddingHorizontal: 20, paddingBottom: 20, gap: 16 }, style]}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1, paddingTop: 16, paddingHorizontal: 20 }, style]}>{children}</View>
        )}
      </View>
      {footer}
    </KeyboardAvoidingView>
  );
}

export function Footer({ children }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', left: 20, right: 20, bottom: Math.max(insets.bottom, 12) + 12 }}>{children}</View>
  );
}
