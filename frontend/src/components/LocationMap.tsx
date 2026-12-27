import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { resolveImageUrl } from '../services/api';

export interface MapMarkerItem {
  id: number;
  latitude: number;
  longitude: number;
  title: string;
  status: string;
  damageType?: string;
  imageUrl?: string;
}

interface LocationMapProps {
  markers: MapMarkerItem[];
  heightClass?: string;
  defaultCenter?: [number, number];
  defaultZoom?: number;
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#d97706',
  in_progress: '#0284c7',
  resolved: '#059669',
  rejected: '#e11d48',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function LocationMap({
  markers,
  heightClass = 'h-96',
  defaultCenter = [20.5937, 78.9629],
  defaultZoom = 5,
}: LocationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView(defaultCenter, defaultZoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (markers.length === 0) {
      map.setView(defaultCenter, defaultZoom);
      return;
    }

    const bounds: [number, number][] = [];
    markers.forEach((m) => {
      const color = STATUS_COLORS[m.status] ?? '#2563eb';
      const circle = L.circleMarker([m.latitude, m.longitude], {
        radius: 9,
        color: '#0f172a',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.9,
      });

      const imgHtml = m.imageUrl
        ? `<img src="${escapeHtml(resolveImageUrl(m.imageUrl))}" alt="" style="width:160px;height:90px;object-fit:cover;border-radius:6px;margin-top:6px;" />`
        : '';

      circle.bindPopup(
        `<div style="font-size:12px;line-height:1.4;min-width:150px;">
          <strong>${escapeHtml(m.title)}</strong><br/>
          ${m.damageType ? `Category: ${escapeHtml(m.damageType)}<br/>` : ''}
          Status: ${escapeHtml(m.status.replace('_', ' '))}<br/>
          <span style="color:#475569;font-family:monospace;">${m.latitude.toFixed(5)}, ${m.longitude.toFixed(5)}</span>
          ${imgHtml}
        </div>`
      );
      circle.addTo(layer);
      bounds.push([m.latitude, m.longitude]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 15);
    } else {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    }
  }, [markers]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-xl border border-slate-200 ${heightClass}`}
      aria-label="Interactive road damage map"
    />
  );
}
