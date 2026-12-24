import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { WebView } from 'react-native-webview';
import T from './T';
import { useTheme } from '../store';

const MAP_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #eef2ff; }
    .leaflet-control-attribution { font-size: 9px !important; opacity: 0.7; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false }).setView([20.5937, 78.9629], 4);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    var routeLine = L.polyline([], { color: '#7C3AED', weight: 5, opacity: 0.92 }).addTo(map);
    var startDot = null;
    var currentDot = null;
    var currentHalo = null;

    window.updateRoute = function(points, center, accent) {
      if (accent) routeLine.setStyle({ color: accent });
      var latlngs = (points || []).map(function(p) { return [p.latitude, p.longitude]; });
      routeLine.setLatLngs(latlngs);

      var active = latlngs.length ? latlngs[latlngs.length - 1] : (center ? [center.latitude, center.longitude] : null);
      if (latlngs.length >= 1) {
        if (!startDot) {
          startDot = L.circleMarker(latlngs[0], { radius: 6, color: '#ffffff', weight: 2, fillColor: '#10B981', fillOpacity: 1 }).addTo(map);
        } else {
          startDot.setLatLng(latlngs[0]);
        }
      } else if (startDot) {
        map.removeLayer(startDot);
        startDot = null;
      }

      if (active) {
        if (!currentHalo) {
          currentHalo = L.circleMarker(active, { radius: 14, color: accent || '#7C3AED', weight: 0, fillColor: accent || '#7C3AED', fillOpacity: 0.25 }).addTo(map);
          currentDot = L.circleMarker(active, { radius: 7, color: '#ffffff', weight: 2.5, fillColor: accent || '#7C3AED', fillOpacity: 1 }).addTo(map);
          map.setView(active, 17, { animate: false });
        } else {
          currentHalo.setLatLng(active);
          currentDot.setLatLng(active);
          map.panTo(active, { animate: true });
        }
      }
    };
  </script>
</body>
</html>`;

export default function RouteMap({ points = [], centerCoord = null, height = 200, compact = false }) {
  const t = useTheme();
  const webRef = useRef(null);
  const w = compact ? 76 : 300;
  const h = height;
  const pad = compact ? 8 : 20;

  const projected = useMemo(() => {
    if (!compact || !points || points.length < 2) return null;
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
  }, [compact, points, w, h, pad]);

  const pushToMap = () => {
    if (!webRef.current) return;
    const js = `window.updateRoute && window.updateRoute(${JSON.stringify(points)}, ${JSON.stringify(centerCoord)}, ${JSON.stringify(t.primary)}); true;`;
    webRef.current.injectJavaScript(js);
  };

  useEffect(() => {
    if (!compact) pushToMap();
  }, [points, centerCoord, t.primary, compact]);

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

  if (Platform.OS === 'web') {
    return (
      <View style={{ height, borderRadius: 22, backgroundColor: t.track, alignItems: 'center', justifyContent: 'center' }}>
        <T w={600} size={12} sub>
          Live street map available on mobile device
        </T>
      </View>
    );
  }

  return (
    <View style={{ height, borderRadius: 22, overflow: 'hidden', backgroundColor: t.track, borderWidth: 1, borderColor: t.glassBorder }}>
      <WebView
        ref={webRef}
        source={{ html: MAP_HTML }}
        style={{ flex: 1, backgroundColor: 'transparent' }}
        onLoadEnd={pushToMap}
        scrollEnabled={false}
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}
