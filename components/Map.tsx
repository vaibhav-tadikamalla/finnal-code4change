'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Coordinates, Route, Incident } from '@/types';
import type { FeatureCollection } from 'geojson';

interface MapProps {
  origin: Coordinates | null;
  destination: Coordinates | null;
  routes: Route[];
  selectedRoute: Route | null;
  incidents: Incident[];
  onMapClick: (coords: Coordinates) => void;
  onRouteSelect: (route: Route) => void;
}

export default function Map({
  origin,
  destination,
  routes,
  selectedRoute,
  incidents,
  onMapClick,
  onRouteSelect,
}: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const originMarker = useRef<maplibregl.Marker | null>(null);
  const destMarker = useRef<maplibregl.Marker | null>(null);
  const incidentMarkers = useRef<maplibregl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  const addLightHeatmapLayer = useCallback(() => {
    if (!map.current) return;

    const vijayawadaLights = require('@/data/vijayawada-lights.json');

    const heatmapData: FeatureCollection = {
      type: 'FeatureCollection',
      features: vijayawadaLights.grid.map((point: any) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [point.lng, point.lat],
        },
        properties: {
          intensity: point.intensity / 100,
        },
      })),
    };

    if (map.current.getSource('light-heatmap')) return;

    map.current.addSource('light-heatmap', {
      type: 'geojson',
      data: heatmapData,
    });

    map.current.addLayer({
      id: 'light-heatmap-layer',
      type: 'heatmap',
      source: 'light-heatmap',
      paint: {
        'heatmap-weight': ['get', 'intensity'],
        'heatmap-intensity': 0.6,
        'heatmap-radius': 40,
        'heatmap-opacity': 0.4,
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0,
          'rgba(0, 0, 0, 0)',
          0.2,
          'rgba(139, 0, 0, 0.4)',
          0.4,
          'rgba(255, 165, 0, 0.5)',
          0.6,
          'rgba(255, 255, 0, 0.6)',
          0.8,
          'rgba(0, 255, 0, 0.7)',
          1,
          'rgba(0, 255, 255, 0.8)',
        ],
      },
    });
  }, []);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style:
        process.env.NEXT_PUBLIC_MAP_STYLE ||
        'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
      center: [
        parseFloat(process.env.NEXT_PUBLIC_DEFAULT_LNG || '80.6480'),
        parseFloat(process.env.NEXT_PUBLIC_DEFAULT_LAT || '16.5062'),
      ],
      zoom: parseFloat(process.env.NEXT_PUBLIC_DEFAULT_ZOOM || '13'),
      attributionControl: false,
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'bottom-right');
    map.current.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: { enableHighAccuracy: true },
        trackUserLocation: true,
      }),
      'bottom-right'
    );

    map.current.on('load', () => {
      setMapLoaded(true);
      addLightHeatmapLayer();
    });

    map.current.on('click', (e) => {
      onMapClick({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [onMapClick, addLightHeatmapLayer]);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    originMarker.current?.remove();

    if (origin) {
      const el = document.createElement('div');
      el.className = 'origin-marker';
      el.innerHTML = `
        <div class="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center 
                    border-4 border-white shadow-lg relative">
          <span class="text-white font-bold">A</span>
          <div class="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-50"></div>
        </div>
      `;

      originMarker.current = new maplibregl.Marker({ element: el })
        .setLngLat([origin.lng, origin.lat])
        .addTo(map.current);
    }
  }, [origin, mapLoaded]);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    destMarker.current?.remove();

    if (destination) {
      const el = document.createElement('div');
      el.className = 'dest-marker';
      el.innerHTML = `
        <div class="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center 
                    border-4 border-white shadow-lg relative">
          <span class="text-white font-bold">B</span>
          <div class="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-50"></div>
        </div>
      `;

      destMarker.current = new maplibregl.Marker({ element: el })
        .setLngLat([destination.lng, destination.lat])
        .addTo(map.current);

      if (origin) {
        const bounds = new maplibregl.LngLatBounds()
          .extend([origin.lng, origin.lat])
          .extend([destination.lng, destination.lat]);

        map.current.fitBounds(bounds, { padding: 100 });
      }
    }
  }, [destination, origin, mapLoaded]);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    routes.forEach((_, index) => {
      const layerId = `route-${index}`;
      const outlineId = `route-outline-${index}`;
      if (map.current?.getLayer(layerId)) map.current.removeLayer(layerId);
      if (map.current?.getLayer(outlineId)) map.current.removeLayer(outlineId);
      if (map.current?.getSource(layerId)) map.current.removeSource(layerId);
    });

    routes.forEach((route, index) => {
      const layerId = `route-${index}`;
      const isSelected = selectedRoute?.id === route.id;

      map.current!.addSource(layerId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: route.geometry,
        },
      });

      map.current!.addLayer({
        id: `route-outline-${index}`,
        type: 'line',
        source: layerId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#000000',
          'line-width': isSelected ? 10 : 6,
          'line-opacity': isSelected ? 0.5 : 0.3,
        },
      });

      map.current!.addLayer({
        id: layerId,
        type: 'line',
        source: layerId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': route.color,
          'line-width': isSelected ? 6 : 4,
          'line-opacity': isSelected ? 1 : 0.6,
        },
      });

      map.current!.on('click', layerId, () => {
        onRouteSelect(route);
      });

      map.current!.on('mouseenter', layerId, () => {
        if (map.current) map.current.getCanvas().style.cursor = 'pointer';
      });

      map.current!.on('mouseleave', layerId, () => {
        if (map.current) map.current.getCanvas().style.cursor = '';
      });
    });
  }, [routes, selectedRoute, mapLoaded, onRouteSelect]);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    incidentMarkers.current.forEach((marker) => marker.remove());
    incidentMarkers.current = [];

    incidents.forEach((incident) => {
      const el = document.createElement('div');
      el.className = 'incident-marker';

      const color =
        incident.severity === 'high'
          ? '#ef4444'
          : incident.severity === 'medium'
          ? '#f59e0b'
          : '#fbbf24';

      el.innerHTML = `
        <div class="relative">
          <div class="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs"
               style="background-color: ${color}">
            ⚠️
          </div>
        </div>
      `;

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([incident.location.lng, incident.location.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 25 }).setHTML(`
            <div class="p-2">
              <h3 class="font-bold text-sm">${incident.type.replace('_', ' ').toUpperCase()}</h3>
              <p class="text-xs mt-1">${incident.description}</p>
              <p class="text-xs text-gray-400 mt-2">
                Verified by ${incident.verified_count} users
              </p>
            </div>
          `)
        )
        .addTo(map.current!);

      incidentMarkers.current.push(marker);
    });
  }, [incidents, mapLoaded]);

  return (
    <div className="w-full h-full relative">
      <div ref={mapContainer} className="w-full h-full" />

      <div className="absolute bottom-4 left-4 bg-dark-900/90 backdrop-blur-sm rounded-lg 
                      border border-white/10 p-3 text-xs">
        <h4 className="font-medium mb-2 text-gray-300">Light Intensity</h4>
        <div className="flex items-center gap-2">
          <div className="w-20 h-2 rounded-full bg-gradient-to-r from-red-600 via-yellow-400 to-cyan-400" />
        </div>
        <div className="flex justify-between text-gray-500 mt-1">
          <span>Dark</span>
          <span>Bright</span>
        </div>
      </div>

      {!origin && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-dark-900/90 backdrop-blur-sm 
                        rounded-lg border border-primary-500/30 px-4 py-2 text-sm text-primary-400">
          👆 Click on the map to set your starting point
        </div>
      )}
      {origin && !destination && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-dark-900/90 backdrop-blur-sm 
                        rounded-lg border border-primary-500/30 px-4 py-2 text-sm text-primary-400">
          👆 Click on the map to set your destination
        </div>
      )}
    </div>
  );
}
