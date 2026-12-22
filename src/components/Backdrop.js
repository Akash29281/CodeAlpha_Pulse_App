import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '../store';

// The pastel / midnight "aurora": soft radial colour blobs over a base colour.
export default function Backdrop() {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.bgBase }]}>
      <Svg width={width} height={height}>
        <Defs>
          {t.blobs.map((b, i) => (
            <RadialGradient
              key={i}
              id={`blob${i}`}
              cx={b.x * width}
              cy={b.y * height}
              r={b.r * height * 0.75}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0" stopColor={b.color} stopOpacity={b.a ?? 1} />
              <Stop offset="1" stopColor={b.color} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        {t.blobs.map((b, i) => (
          <Rect key={i} x={0} y={0} width={width} height={height} fill={`url(#blob${i})`} />
        ))}
      </Svg>
    </View>
  );
}
