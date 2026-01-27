import type { LineString } from 'geojson';

// Location Types
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Location extends Coordinates {
  name: string;
  address?: string;
}

// Route Types
export interface RouteSegment {
  coordinates: [number, number][];
  lightScore: number;
  distance: number;
  duration: number;
}

export interface Route {
  id: string;
  name: string;
  segments: RouteSegment[];
  totalDistance: number;
  totalDuration: number;
  overallSafetyScore: number;
  safetyBreakdown: SafetyBreakdown;
  geometry: LineString;
  color: string;
}

export interface SafetyBreakdown {
  lightingScore: number;
  crowdReports: number;
  timeOfDayFactor: number;
  historicalIncidents: number;
  footTraffic: number;
}

// Incident Types
export type IncidentType =
  | 'harassment'
  | 'poor_lighting'
  | 'unsafe_area'
  | 'broken_streetlight'
  | 'isolated_area'
  | 'other';

export type IncidentSeverity = 'low' | 'medium' | 'high';

export interface Incident {
  id: string;
  type: IncidentType;
  severity: IncidentSeverity;
  location: Coordinates;
  description: string;
  reported_at: string;
  verified_count: number;
  is_active: boolean;
}

export interface IncidentReport {
  type: IncidentType;
  severity: IncidentSeverity;
  location: Coordinates;
  description: string;
}

// VIIRS Light Data
export interface LightDataPoint {
  lat: number;
  lng: number;
  intensity: number; // 0-100
  timestamp: string;
}

export interface RoadSegmentLight {
  segment_id: string;
  coordinates: [number, number][];
  avg_intensity: number;
  last_updated: string;
}

// API Response Types
export interface RouteResponse {
  routes: Route[];
  origin: Location;
  destination: Location;
  timestamp: string;
}

export interface SafetyScoreResponse {
  score: number;
  breakdown: SafetyBreakdown;
  recommendations: string[];
}

// Map Types
export interface MapViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch?: number;
  bearing?: number;
}

// User Types
export interface User {
  id: string;
  email: string;
  safety_points: number;
  reports_count: number;
  verified_reports: number;
  created_at: string;
}
