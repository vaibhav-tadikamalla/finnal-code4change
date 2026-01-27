import { SafetyBreakdown } from '@/types';

let lightGrid: Array<{ lat: number; lng: number; intensity: number }> = [];

try {
  const vijayawadaLightData = require('@/data/vijayawada-lights.json');
  lightGrid = vijayawadaLightData.grid || [];
} catch (error) {
  console.warn('Could not load light data, using empty grid');
}

export async function calculateSafetyScore(
  routeCoordinates: [number, number][]
): Promise<{ score: number; breakdown: SafetyBreakdown }> {
  const breakdown: SafetyBreakdown = {
    lightingScore: 70,
    crowdReports: 75,
    timeOfDayFactor: getTimeOfDayFactor(),
    historicalIncidents: 80,
    footTraffic: estimateFootTraffic(),
  };

  try {
    if (routeCoordinates && routeCoordinates.length > 0) {
      breakdown.lightingScore = calculateLightingScore(routeCoordinates);
    }

    try {
      breakdown.crowdReports = await getCrowdReportScore(routeCoordinates);
    } catch {
      console.warn('Could not fetch crowd reports, using default');
    }
  } catch (error) {
    console.error('Error calculating safety score:', error);
  }

  const weights = {
    lighting: 0.35,
    crowdReports: 0.25,
    timeOfDay: 0.15,
    historical: 0.15,
    footTraffic: 0.10,
  };

  const overallScore = Math.round(
    breakdown.lightingScore * weights.lighting +
      breakdown.crowdReports * weights.crowdReports +
      breakdown.timeOfDayFactor * weights.timeOfDay +
      breakdown.historicalIncidents * weights.historical +
      breakdown.footTraffic * weights.footTraffic
  );

  return {
    score: Math.min(100, Math.max(0, overallScore)),
    breakdown,
  };
}

function calculateLightingScore(coordinates: [number, number][]): number {
  if (!coordinates || coordinates.length === 0 || lightGrid.length === 0) {
    return 70;
  }

  let totalIntensity = 0;
  let pointCount = 0;

  for (const [lng, lat] of coordinates) {
    const nearestLight = findNearestLightPoint(lat, lng);
    if (nearestLight) {
      totalIntensity += nearestLight.intensity;
      pointCount++;
    }
  }

  if (pointCount === 0) return 70;
  return Math.round(totalIntensity / pointCount);
}

function findNearestLightPoint(
  lat: number,
  lng: number
): { intensity: number } | null {
  if (lightGrid.length === 0) return null;

  let nearest: { intensity: number } | null = null;
  let minDistance = Infinity;

  for (const point of lightGrid) {
    const distance = Math.sqrt(
      Math.pow(point.lat - lat, 2) + Math.pow(point.lng - lng, 2)
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearest = { intensity: point.intensity };
    }
  }

  if (minDistance < 0.005 && nearest) {
    return nearest;
  }
  return null;
}

async function getCrowdReportScore(
  coordinates: [number, number][]
): Promise<number> {
  try {
    const response = await fetch('/api/incidents/near-route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coordinates }),
    });

    if (response.ok) {
      const data = await response.json();
      const incidentCount = data.incidents?.length || 0;
      return Math.max(0, 100 - incidentCount * 15);
    }
  } catch (error) {
    console.warn('Error fetching crowd reports:', error);
  }

  return 75;
}

function getTimeOfDayFactor(): number {
  const hour = new Date().getHours();

  if (hour >= 6 && hour < 8) return 80;
  if (hour >= 8 && hour < 18) return 95;
  if (hour >= 18 && hour < 20) return 75;
  if (hour >= 20 && hour < 22) return 60;
  return 40;
}

function estimateFootTraffic(): number {
  const hour = new Date().getHours();
  let traffic = 50;

  if (hour >= 8 && hour < 10) traffic += 30;
  if (hour >= 17 && hour < 19) traffic += 35;
  if (hour >= 22 || hour < 6) traffic -= 30;

  return Math.min(100, Math.max(0, traffic));
}

export function getSafetyLabel(score: number): {
  label: string;
  color: string;
  emoji: string;
} {
  if (score >= 80) {
    return { label: 'Very Safe', color: '#22c55e', emoji: '🛡️' };
  }
  if (score >= 60) {
    return { label: 'Moderately Safe', color: '#f59e0b', emoji: '⚠️' };
  }
  if (score >= 40) {
    return { label: 'Use Caution', color: '#f97316', emoji: '🔶' };
  }
  return { label: 'High Risk', color: '#ef4444', emoji: '🚨' };
}

export function getRecommendations(breakdown: SafetyBreakdown): string[] {
  const recommendations: string[] = [];

  if (breakdown.lightingScore < 50) {
    recommendations.push(
      'This route has poorly lit sections. Consider alternatives.'
    );
  }
  if (breakdown.timeOfDayFactor < 50) {
    recommendations.push(
      'Late night travel detected. Share your live location with trusted contacts.'
    );
  }
  if (breakdown.crowdReports < 60) {
    recommendations.push(
      'Recent incidents reported nearby. Stay alert and avoid isolated areas.'
    );
  }
  if (breakdown.footTraffic < 40) {
    recommendations.push(
      'Low foot traffic expected. Prefer main roads where possible.'
    );
  }

  if (recommendations.length === 0) {
    recommendations.push('Route appears safe. Stay aware of your surroundings.');
  }

  return recommendations;
}
