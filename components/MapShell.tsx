'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { RouteGeoJson } from '@/lib/routes';
import type { MarkerData } from '@/lib/types';

interface MapShellProps {
  routeGeoJson?: RouteGeoJson;
  markers?: MarkerData[];
  center?: [number, number];
  zoom?: number;
  accentColor?: string;
  copilotActive?: boolean;
  onPositionUpdate?: (pos: { lat: number; lng: number }) => void;
  onMarkerClick?: (marker: MarkerData) => void;
}

const kindMarkerStyles: Record<string, { bg: string; border: string; text: string }> = {
  checkpoint: { bg: '#44403C', border: '#78716C', text: '#F5F0EB' },
  stop: { bg: '#3B5998', border: '#5B9BD5', text: '#fff' },
  view: { bg: '#6B46A5', border: '#9D7EDB', text: '#fff' },
  food: { bg: '#B8860B', border: '#D4A853', text: '#fff' },
  gas: { bg: '#5B7F5B', border: '#8BA888', text: '#fff' },
};

export default function MapShell({
  routeGeoJson,
  markers = [],
  center = [-120.5, 36.0],
  zoom = 6,
  accentColor = '#D4A853',
  copilotActive = false,
  onPositionUpdate,
  onMarkerClick,
}: MapShellProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const geoControl = useRef<mapboxgl.GeolocateControl | null>(null);
  const [loaded, setLoaded] = useState(false);

  const positionCallback = useRef(onPositionUpdate);
  positionCallback.current = onPositionUpdate;

  const markerClickCallback = useRef(onMarkerClick);
  markerClickCallback.current = onMarkerClick;

  const handleGeolocate = useCallback((e: GeolocationPosition) => {
    positionCallback.current?.({
      lat: e.coords.latitude,
      lng: e.coords.longitude,
    });
  }, []);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center,
      zoom,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'bottom-right');

    const gc = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showAccuracyCircle: true,
    });
    geoControl.current = gc;
    map.current.addControl(gc, 'bottom-right');

    gc.on('geolocate', handleGeolocate as unknown as (e: unknown) => void);

    map.current.on('load', () => setLoaded(true));

    return () => {
      gc.off('geolocate', handleGeolocate as unknown as (e: unknown) => void);
      map.current?.remove();
      map.current = null;
      geoControl.current = null;
    };
  }, [center, zoom, handleGeolocate]);

  useEffect(() => {
    if (!geoControl.current || !loaded) return;
    if (copilotActive) {
      geoControl.current.trigger();
    }
  }, [copilotActive, loaded]);

  useEffect(() => {
    if (!map.current || !loaded || !routeGeoJson) return;

    const geoJsonData = routeGeoJson as unknown as GeoJSON.FeatureCollection;
    if (map.current.getSource('route')) {
      (map.current.getSource('route') as mapboxgl.GeoJSONSource).setData(geoJsonData);
    } else {
      map.current.addSource('route', { type: 'geojson', data: geoJsonData });

      map.current.addLayer({
        id: 'route-glow',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': accentColor,
          'line-width': 8,
          'line-opacity': 0.15,
          'line-blur': 4,
        },
      });

      map.current.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': accentColor,
          'line-width': 3,
          'line-opacity': 0.85,
        },
      });
    }
  }, [loaded, routeGeoJson, accentColor]);

  useEffect(() => {
    if (!map.current || !loaded) return;

    const existingMarkers = document.querySelectorAll('.map-marker');
    existingMarkers.forEach((el) => el.remove());

    markers.forEach((m) => {
      const style = kindMarkerStyles[m.kind] || kindMarkerStyles.checkpoint;
      const el = document.createElement('div');
      el.className = 'map-marker';
      el.style.cssText = `
        width: 30px; height: 30px; border-radius: 50%;
        background: ${style.bg}; border: 2px solid ${style.border};
        display: flex; align-items: center; justify-content: center;
        font-size: 11px; font-weight: 600; color: ${style.text};
        cursor: pointer; transition: transform 0.15s ease;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      `;
      el.textContent = m.label.charAt(0).toUpperCase();
      el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.2)'; });
      el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)'; });
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        markerClickCallback.current?.(m);
      });

      new mapboxgl.Marker({ element: el })
        .setLngLat([m.lng, m.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 20, closeButton: false })
            .setText(m.label)
        )
        .addTo(map.current!);
    });
  }, [loaded, markers]);

  return (
    <div ref={mapContainer} className="w-full h-full" />
  );
}
