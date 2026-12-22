import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Backdrop from './Backdrop';

// Page shell: aurora background + safe-area padding + scrolling content.
// `footer` is pinned to the bottom (e.g. a Save button); `bottomSpace` keeps content clear of it.
export default function Screen({ children, footer, bottomSpace = 130, scroll = true, style }) {
  const insets = useSafeAreaInsets();
  const top = insets.top + 16;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Backdrop />
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[{ paddingTop: top, paddingHorizontal: 20, paddingBottom: bottomSpace, gap: 16 }, style]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingTop: top, paddingHorizontal: 20 }, style]}>{children}</View>
      )}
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
