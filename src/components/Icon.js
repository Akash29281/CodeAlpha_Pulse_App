import React from 'react';
import Svg, { Path } from 'react-native-svg';

// circle as a path so every icon is just a list of path strings
const c = (cx, cy, r) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const PATHS = {
  home: ['M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  chart: ['M5 20V10M12 20V4M19 20v-7'],
  plus: ['M12 5v14M5 12h14'],
  minus: ['M5 12h14'],
  calendar: ['M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z', 'M3 10h18M8 3v4M16 3v4'],
  user: [c(12, 8, 4), 'M4 21c0-4 4-6 8-6s8 2 8 6'],
  camera: ['M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z', c(12, 13, 3.5)],
  phone: ['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M12 18h.01'],
  sync: ['M21 12a9 9 0 0 1-15.5 6.3M3 12a9 9 0 0 1 15.5-6.3', 'M16 5h3v3M8 19H5v-3'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  flame: ['M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z'],
  dumbbell: ['M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12'],
  route: [c(7, 18, 2), c(17, 6, 2), 'M9 18h5a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h5'],
  bike: [c(6, 17, 3.5), c(18, 17, 3.5), 'M6 17l4-8h5l3 8M10 9l2 8M9 6h3'],
  yoga: [c(12, 5, 2), 'M12 8v5M6 10l6 3 6-3M9 21l3-8 3 8'],
  swim: [
    'M2 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2',
    'M14 8l3-3 2 2-3 3z',
  ],
  back: ['M15 5l-7 7 7 7'],
  chevron: ['M9 5l7 7-7 7'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  trend: ['M4 17l5-5 4 3 7-8', 'M15 7h5v5'],
  moon: ['M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z'],
  download: ['M12 4v11M7 10l5 5 5-5M5 20h14'],
  trash: ['M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'],
  target: [c(12, 12, 9), c(12, 12, 4)],
  lock: ['M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z', 'M8 11V8a4 4 0 0 1 8 0v3'],
  pulse: ['M24 44h9l5-11 8 20 5-9h9'],
};

export default function Icon({ name, size = 22, color = '#000', stroke = 1.8 }) {
  const paths = PATHS[name] || [];
  const vb = name === 'pulse' ? '0 0 84 84' : '0 0 24 24';
  return (
    <Svg
      width={size}
      height={size}
      viewBox={vb}
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d, i) => (
        <Path key={i} d={d} />
      ))}
    </Svg>
  );
}