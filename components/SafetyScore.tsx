'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Lightbulb,
  Users,
  Clock,
  AlertTriangle,
  TrendingUp,
  CheckCircle,
  Info,
} from 'lucide-react';
import { Route } from '@/types';
import { getSafetyLabel, getRecommendations } from '@/lib/safety-calculator';

interface SafetyScoreProps {
  route: Route;
}

export default function SafetyScore({ route }: SafetyScoreProps) {
  const { safetyBreakdown, overallSafetyScore } = route;
  const safetyInfo = getSafetyLabel(overallSafetyScore);
  const recommendations = getRecommendations(safetyBreakdown);
  const [previewHour, setPreviewHour] = useState(20);

  const previewScore = useMemo(() => {
    const previewBreakdown = {
      ...safetyBreakdown,
      timeOfDayFactor: getTimeFactorByHour(previewHour),
    };
    return calculateCompositeScore(previewBreakdown);
  }, [previewHour, safetyBreakdown]);

  const factors = [
    {
      icon: Lightbulb,
      label: 'Street Lighting',
      score: safetyBreakdown.lightingScore,
      description: 'Based on NASA VIIRS satellite nighttime imagery',
      color: getScoreColor(safetyBreakdown.lightingScore),
    },
    {
      icon: Users,
      label: 'Crowd Reports',
      score: safetyBreakdown.crowdReports,
      description: 'Real-time reports from other users',
      color: getScoreColor(safetyBreakdown.crowdReports),
    },
    {
      icon: Clock,
      label: 'Time of Day',
      score: safetyBreakdown.timeOfDayFactor,
      description: 'Current time safety factor',
      color: getScoreColor(safetyBreakdown.timeOfDayFactor),
    },
    {
      icon: AlertTriangle,
      label: 'Historical Incidents',
      score: safetyBreakdown.historicalIncidents,
      description: 'Past 30 days incident analysis',
      color: getScoreColor(safetyBreakdown.historicalIncidents),
    },
    {
      icon: TrendingUp,
      label: 'Foot Traffic',
      score: safetyBreakdown.footTraffic,
      description: 'Estimated pedestrian activity',
      color: getScoreColor(safetyBreakdown.footTraffic),
    },
  ];

  return (
    <div className="p-4 space-y-6">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="relative inline-flex items-center justify-center"
        >
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-night-700"
            />
            <motion.circle
              cx="64"
              cy="64"
              r="56"
              stroke={safetyInfo.color}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              initial={{ strokeDasharray: '0 352' }}
              animate={{ strokeDasharray: `${(overallSafetyScore / 100) * 352} 352` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold" style={{ color: safetyInfo.color }}>
              {overallSafetyScore}%
            </span>
            <span className="text-xs text-slate-400">Safety Score</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4"
        >
          <span
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border border-white/10"
            style={{ backgroundColor: `${safetyInfo.color}20`, color: safetyInfo.color }}
          >
            <span>{safetyInfo.emoji}</span>
            {safetyInfo.label}
          </span>
        </motion.div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
          <Info className="w-4 h-4" />
          Why This Score?
        </h3>

        {factors.map((factor, index) => (
          <motion.div
            key={factor.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + index * 0.1 }}
            className="bg-white/5 rounded-xl p-3 border border-white/10"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <factor.icon className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-white">{factor.label}</span>
              </div>
              <span className="text-sm font-bold" style={{ color: factor.color }}>
                {factor.score}%
              </span>
            </div>

            <div className="h-1.5 bg-night-700 rounded-full overflow-hidden mb-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${factor.score}%` }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                className="h-full rounded-full"
                style={{ backgroundColor: factor.color }}
              />
            </div>

            <p className="text-xs text-slate-500">{factor.description}</p>
          </motion.div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-slate-300">Recommendations</h3>
          <span className="text-xs text-slate-500">Scroll for more</span>
        </div>

        <div className="relative">
          <div className="max-h-44 overflow-y-auto pr-2 space-y-2">
            {recommendations.map((rec, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/10"
              >
                {overallSafetyScore >= 70 ? (
                  <CheckCircle className="w-5 h-5 text-safe-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-action-500 flex-shrink-0 mt-0.5" />
                )}
                <p className="text-sm text-slate-300">{rec}</p>
              </motion.div>
            ))}
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-night-950/80 to-transparent" />
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-300">Time-of-night preview</p>
          <span className="text-xs text-slate-400">Score only • no rerouting</span>
        </div>
        <div className="mt-3">
          <input
            type="range"
            min={18}
            max={24}
            value={previewHour}
            onChange={(event) => setPreviewHour(Number(event.target.value))}
            className="w-full accent-brand-500"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>6 PM</span>
            <span>{previewHour === 24 ? '12 AM' : `${previewHour} PM`}</span>
            <span>12 AM</span>
          </div>
        </div>
        <div className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
          Previewed safety score: <span className="text-white font-semibold">{previewScore}%</span>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10">
        <p className="text-xs text-slate-500 text-center">
          Data sources: NASA VIIRS Nighttime Lights • OpenStreetMap • Community Reports •
          Sunrise-Sunset API
        </p>
      </div>
    </div>
  );
}

function getScoreColor(score: number): string {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#f59e0b';
  return '#ef4444';
}

function calculateCompositeScore(breakdown: Route['safetyBreakdown']) {
  const weights = {
    lighting: 0.35,
    crowdReports: 0.25,
    timeOfDay: 0.15,
    historical: 0.15,
    footTraffic: 0.1,
  };

  const rawScore =
    breakdown.lightingScore * weights.lighting +
    breakdown.crowdReports * weights.crowdReports +
    breakdown.timeOfDayFactor * weights.timeOfDay +
    breakdown.historicalIncidents * weights.historical +
    breakdown.footTraffic * weights.footTraffic;

  return Math.round(Math.min(100, Math.max(0, rawScore)));
}

function getTimeFactorByHour(hour: number) {
  if (hour >= 18 && hour < 20) return 75;
  if (hour >= 20 && hour < 22) return 60;
  return 40;
}
