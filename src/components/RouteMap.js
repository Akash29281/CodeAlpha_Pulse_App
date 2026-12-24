import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import T from './T';
import { useTheme } from '../store';

export default function RouteMap({ points = [], height = 160, compact = false }) {
  const t = useTheme();
  const w = compact ? 76 : 300;
  const h = height;
  const pad = compact ? 8 : 20;

  const projected = useMemo(() => {
    if (!points || points.length < 2) return null;
    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const p of points) {
      if (p.latitude < minLat) minLat = p.latitude;
      if (p.latitude > maxLat) maxLat = p.latitude;
      if (p.longitude < minLng) minLng = p.longitude;
      if (p.longitude > maxLng) maxLng = p.longitude;
    }
    const spanLat = Math.max(maxLat - minLat, 0.0004);
    const spanLng = Math.max(maxLng - minLng, 0.0004);
    const innerW = w - pad * 2;
    const innerH = h - pad * 2;

    const pts = points.map((p) => {
      const x = pad + ((p.longitude - minLng) / spanLng) * innerW;
      const y = pad + (1 - (p.latitude - minLat) / spanLat) * innerH;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    const d = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x} ${pt.y}`).join(' ');
    return { d, start: pts[0], end: pts[pts.length - 1] };
  }, [points, w, h, pad]);

  if (compact) {
    if (!projected) return null;
    return (
      <View style={{ width: w, height: h, borderRadius: 12, backgroundColor: t.track, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          <Path d={projected.d} stroke={t.primary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Circle cx={projected.start.x} cy={projected.start.y} r={2.5} fill={t.accent.mint.fg} />
          <Circle cx={projected.end.x} cy={projected.end.y} r={3} fill={t.primary} />
        </Svg>
      </View>
    );
  }

  return (
    <View style={{ height, borderRadius: 22, backgroundColor: t.track, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width="100%" height={height} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((r) => (
          <Line key={`h-${r}`} x1={0} y1={h * r} x2={w} y2={h * r} stroke={t.divider} strokeWidth={1} strokeDasharray="4 4" />
        ))}
        {[0.25, 0.5, 0.75].map((r) => (
          <Line key={`v-${r}`} x1={w * r} y1={0} x2={w * r} y2={h} stroke={t.divider} strokeWidth={1} strokeDasharray="4 4" />
        ))}
        {projected ? (
          <>
            <Path d={projected.d} stroke={t.primary} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Circle cx={projected.start.x} cy={projected.start.y} r={5} fill={t.accent.mint.fg} />
            <Circle cx={projected.end.x} cy={projected.end.y} r={10} fill={t.primary} opacity={0.22} />
            <Circle cx={projected.end.x} cy={projected.end.y} r={5.5} fill={t.primary} />
          </>
        ) : (
          <>
            <Circle cx={w / 2} cy={h / 2} r={14} fill={t.primary} opacity={0.18} />
            <Circle cx={w / 2} cy={h / 2} r={5} fill={t.primary} />
          </>
        )}
      </Svg>
      {!projected && (
        <View style={{ position: 'absolute', bottom: 10 }}>
          <T w={600} size={11} sub>
            Route path appears as you move
          </T>
        </View>
      )}
    </View>
  );
}
