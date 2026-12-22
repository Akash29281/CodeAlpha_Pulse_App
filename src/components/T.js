import React from 'react';
import { Text } from 'react-native';
import { FONT } from '../theme';
import { useTheme } from '../store';

// Themed text. `w` picks the font weight (500/600/700/800); `sub` uses the muted colour.
export default function T({ w = 600, size = 15, color, sub, style, children, ...rest }) {
  const t = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.2}
      {...rest}
      style={[
        {
          fontFamily: FONT[w] || FONT[600],
          fontSize: size,
          lineHeight: Math.round(size * 1.3),
          color: color || (sub ? t.sub : t.text),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
