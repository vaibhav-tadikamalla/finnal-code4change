'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { Clock, Ruler, Shield, Lightbulb, AlertTriangle } from 'lucide-react';
import { Route } from '@/types';

interface RouteComparisonProps {
  routes: Route[];
  selectedRoute: Route | null;
  onSelectRoute: (route: Route) => void;
}

export default function RouteComparison({
  routes,
  selectedRoute,
  onSelectRoute,
}: RouteComparisonProps) {
  const [expandedRouteId, setExpandedRouteId] = useState<string | null>(null);

  return (
    <div className="p-4 space-y-4">
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-white">Route Options</h2>
        <p className="text-sm text-slate-400 mt-1">
          {routes.length} routes found • Sorted by safety
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">NightLight insights</p>
            <p className="text-sm text-white mt-2">
              Select the safest route for better lighting and verified reports.
            </p>
          </div>
          <div className="glass-pill rounded-full px-3 py-1 text-xs text-brand-200">
            Safer first
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {routes.map((route, index) => {
          const isSelected = selectedRoute?.id === route.id;
          const safetyColor = getSafetyColor(route.overallSafetyScore);
          const breakdown = buildBreakdown(route.safetyBreakdown);

          return (
            <motion.button
              key={route.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onSelectRoute(route)}
              className={`w-full p-4 rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'bg-brand-500/10 border-brand-500/50 ring-2 ring-brand-500/20'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {index === 0 ? '🛡️' : index === 1 ? '⚡' : '🏃'}
                  </span>
                  <span className="font-medium text-white">{route.name}</span>
                  {index === 0 && (
                    <span className="ml-2 rounded-full bg-safe-500/15 text-safe-300 text-xs px-2 py-0.5 border border-safe-500/40">
                      Best choice
                    </span>
                  )}
                </div>
                <div
                  className="px-3 py-1 rounded-full text-sm font-bold"
                  style={{
                    backgroundColor: `${safetyColor}20`,
                    color: safetyColor,
                  }}
                >
                  {route.overallSafetyScore}% Safe
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(route.totalDuration)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Ruler className="w-4 h-4" />
                  <span>{formatDistance(route.totalDistance)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm" style={{ color: safetyColor }}>
                  <Lightbulb className="w-4 h-4" />
                  <span>{route.safetyBreakdown.lightingScore}% Lit</span>
                </div>
              </div>

              <div className="h-2 bg-night-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${route.overallSafetyScore}%` }}
                  transition={{ duration: 0.5, delay: index * 0.1 + 0.2 }}
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${safetyColor}, ${safetyColor}88)`,
                  }}
                />
              </div>

              {index > 0 && routes.length > 0 && (
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <AlertTriangle className="w-3 h-3" />
                  <span>
                    +{formatDuration(route.totalDuration - routes[routes.length - 1].totalDuration)}{' '}
                    but{' '}
                    <span className="text-safe-400">
                      {route.overallSafetyScore - routes[routes.length - 1].overallSafetyScore}% safer
                    </span>
                  </span>
                </div>
              )}

              {isSelected && (
                <div className="mt-3 flex items-center justify-center gap-2 text-brand-400 text-sm">
                  <Shield className="w-4 h-4" />
                  <span>Currently viewing on map</span>
                </div>
              )}

              <div className="mt-4">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setExpandedRouteId((prev) => (prev === route.id ? null : route.id));
                  }}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  {expandedRouteId === route.id ? 'Hide risk breakdown' : 'View risk breakdown'}
                </button>
              </div>

              {expandedRouteId === route.id && (
                <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
                  <p className="text-xs text-slate-400">Safety score composition (reported data)</p>
                  {breakdown.map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-xs">
                      <span className="text-slate-300">{item.label}</span>
                      <span className="text-slate-200">{item.percent}%</span>
                    </div>
                  ))}
                  <p className="text-[11px] text-slate-500">
                    Contributions are proportional to signal weights and available data.
                  </p>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-white/5 rounded-2xl border border-white/10">
        <h4 className="text-sm font-medium text-slate-300 mb-3">Safety Score Legend</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-safe-500" />
            <span className="text-xs text-slate-400">
              80-100%: Very Safe - Well-lit, high traffic
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-action-500" />
            <span className="text-xs text-slate-400">
              60-79%: Moderate - Some dark sections
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-danger-500" />
            <span className="text-xs text-slate-400">
              Below 60%: Caution - Poorly lit areas
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function getSafetyColor(score: number): string {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#f59e0b';
  return '#ef4444';
}

function buildBreakdown(breakdown: Route['safetyBreakdown']) {
  const weights = {
    lighting: 0.35,
    crowd: 0.25,
    time: 0.15,
    historical: 0.15,
    foot: 0.1,
  };

  const weighted = [
    { label: 'Lighting', value: breakdown.lightingScore, weight: weights.lighting },
    { label: 'Crowd presence', value: breakdown.crowdReports, weight: weights.crowd },
    { label: 'Time of night', value: breakdown.timeOfDayFactor, weight: weights.time },
    { label: 'Historical incidents', value: breakdown.historicalIncidents, weight: weights.historical },
    { label: 'Foot traffic', value: breakdown.footTraffic, weight: weights.foot },
  ];

  const total = weighted.reduce((sum, item) => sum + item.value * item.weight, 0) || 1;

  return weighted.map((item) => ({
    label: item.label,
    percent: Math.round((item.value * item.weight * 100) / total),
  }));
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
