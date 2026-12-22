import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Line } from 'react-native-svg';
import T from './T';
import { useTheme } from '../store';

export default function BarChart({ data, goal, height = 110, gap = 10, width = 300, goalLabel }) {
  const t = useTheme();
  const max = Math.max(goal || 0, ...data.map((d) => d.value), 1);
  const barW = (width - gap * (data.length - 1)) / data.length;
  const goalY = goal ? height - (goal / max) * height : null;

  return (
    <View style={{ width }}>
      <View style={{ height: height + 20 }}>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height, flexDirection: 'row', alignItems: 'flex-end', gap }}>
          {data.map((d, i) => {
            const h = Math.max(4, (d.value / max) * height);
            const active = i === data.length - 1;
            return (
              <LinearGradient
                key={i}
                colors={active ? t.barActive : t.bar}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={{
                  width: barW,
                  height: h,
                  borderRadius: Math.min(12, barW / 2),
                  opacity: d.value === 0 ? 0.45 : 1,
                }}
              />
            );
          })}
        </View>
        {goalY !== null && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 20 + goalY - 1 }}>
            <Svg width={width} height={2}>
              <Line x1={0} y1={1} x2={width} y2={1} stroke={t.sub} strokeWidth={2} strokeDasharray="6 5" opacity={0.6} />
            </Svg>
          </View>
        )}
        {goalLabel && goalY !== null && (
          <T w={700} size={11} sub style={{ position: 'absolute', right: 0, top: Math.max(0, 20 + goalY - 18) }}>
            {goalLabel}
          </T>
        )}
      </View>
      <View style={{ flexDirection: 'row', gap, marginTop: 8 }}>
        {data.map((d, i) => (
          <View key={i} style={{ width: barW, alignItems: 'center' }}>
            <T w={i === data.length - 1 ? 800 : 600} size={12} sub={i !== data.length - 1} numberOfLines={1} style={{ width: 40, textAlign: 'center' }}>
              {d.label}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}
