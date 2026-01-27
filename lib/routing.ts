import { Coordinates, Route } from '@/types';
import { calculateSafetyScore } from './safety-calculator';
import { lineString } from '@turf/helpers';
import turfLength from '@turf/length';

interface ORSParsedRoute {
  id: string;
  label: 'Fastest' | 'Safest' | 'Balanced';
  geometry: {
    coordinates: [number, number][];
    type: string;
  };
  summary: {
    distance: number;
    duration: number;
  };
}

interface ORSResponse {
  routes?: ORSParsedRoute[];
  error?: {
    message: string;
  };
}

export async function getRoutes(
  origin: Coordinates,
  destination: Coordinates,
  alternatives: boolean = true
): Promise<Route[]> {
  try {
    const response = await fetch('/api/route', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ origin, destination, alternatives }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.error || `Request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }

    const data: ORSResponse = await response.json();
    const routeCandidates = Array.isArray(data.routes) ? data.routes : [];

    if (routeCandidates.length === 0) {
      throw new Error('No safe path found for these locations');
    }

    const routes: Route[] = [];

    for (let i = 0; i < routeCandidates.length; i++) {
      const orsRoute = routeCandidates[i];

      if (!orsRoute.geometry?.coordinates) {
        console.warn(`Route ${i} has invalid structure, skipping`);
        continue;
      }

      const hasSummary =
        typeof orsRoute.summary?.distance === 'number' &&
        typeof orsRoute.summary?.duration === 'number' &&
        orsRoute.summary.distance > 0;

      const computedDistanceMeters = hasSummary
        ? orsRoute.summary.distance
        : Math.round(
            turfLength(lineString(orsRoute.geometry.coordinates), {
              units: 'kilometers',
            }) * 1000
          );

      const computedDurationSeconds = hasSummary
        ? orsRoute.summary.duration
        : Math.round(computedDistanceMeters / 1.2);

      const safetyData = await calculateSafetyScore(orsRoute.geometry.coordinates);

      const labelMap: Record<ORSParsedRoute['label'], string> = {
        Fastest: '🏃 Fastest Route',
        Safest: '🛡️ Safest Route',
        Balanced: '⚡ Balanced Route',
      };

      routes.push({
        id: orsRoute.id || `route-${i + 1}`,
        name: labelMap[orsRoute.label] ?? 'Route Option',
        segments: [
          {
            coordinates: orsRoute.geometry.coordinates,
            lightScore: safetyData.breakdown.lightingScore,
            distance: computedDistanceMeters,
            duration: computedDurationSeconds,
          },
        ],
        totalDistance: computedDistanceMeters,
        totalDuration: computedDurationSeconds,
        overallSafetyScore: safetyData.score,
        safetyBreakdown: safetyData.breakdown,
        geometry: {
          type: 'LineString',
          coordinates: orsRoute.geometry.coordinates,
        },
        color: getRouteColor(safetyData.score),
      });
    }

    if (routes.length === 0) {
      throw new Error('Could not process any routes from the response');
    }

    return routes;
  } catch (error) {
    console.error('Routing error:', error);
    throw error;
  }
}

function getRouteColor(safetyScore: number): string {
  if (safetyScore >= 80) return '#22c55e';
  if (safetyScore >= 60) return '#f59e0b';
  return '#ef4444';
}


export async function geocodeAddress(query: string): Promise<Coordinates | null> {
  try {
    const response = await fetch(`/api/geocode?query=${encodeURIComponent(query)}`);

    if (!response.ok) {
      console.error('Geocoding failed:', response.status);
      return null;
    }

    const data = await response.json();
    return data.coordinates || null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

export async function reverseGeocode(coords: Coordinates): Promise<string> {
  try {
    const response = await fetch(
      `/api/reverse-geocode?lat=${coords.lat}&lng=${coords.lng}`
    );

    if (!response.ok) return 'Unknown location';

    const data = await response.json();
    return data?.label || 'Unknown location';
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return 'Unknown location';
  }
}
