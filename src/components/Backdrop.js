import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '../store';

// The pastel / midnight "aurora": soft radial colour blobs over a base colour.
// The size comes from the view's own layout (not useWindowDimensions), so the colours
// always cover the whole screen, including under the status bar and navigation bar.
export default function Backdrop() {
  const t = useTheme();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width, height } = size;

  const onLayout = (e) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
  };

  return (
    <View
      pointerEvents="none"
      onLayout={onLayout}
      style={[StyleSheet.absoluteFill, { backgroundColor: t.bgBase }]}
    >
      {width > 0 && height > 0 && (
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
      )}
    </View>
  );
}