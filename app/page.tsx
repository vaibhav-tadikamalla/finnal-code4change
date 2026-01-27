'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import SearchPanel from '@/components/SearchPanel';
import RouteComparison from '@/components/RouteComparison';
import SafetyScore from '@/components/SafetyScore';
import IncidentReporter from '@/components/IncidentReporter';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Route, Coordinates, Incident } from '@/types';
import { getRoutes } from '@/lib/routing';
import { getActiveIncidents } from '@/lib/supabase';

const Map = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-dark-900">
      <LoadingSpinner text="Loading map..." />
    </div>
  ),
});

export default function Home() {
  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [destination, setDestination] = useState<Coordinates | null>(null);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showIncidentReporter, setShowIncidentReporter] = useState(false);
  const [activePanel, setActivePanel] = useState<'search' | 'routes' | 'safety'>('search');

  const selectedScore = selectedRoute?.overallSafetyScore ?? null;

  const formatDuration = (seconds: number) => {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(1)} km`;
  };

  useEffect(() => {
    async function fetchIncidents() {
      try {
        const data = await getActiveIncidents();
        if (data) {
          setIncidents(
            data.map((inc) => ({
              id: inc.id,
              type: inc.type as any,
              severity: inc.severity as any,
              location: { lat: inc.lat, lng: inc.lng },
              description: inc.description,
              reported_at: inc.reported_at,
              verified_count: inc.verified_count,
              is_active: inc.is_active,
            }))
          );
        }
      } catch (err) {
        console.error('Failed to fetch incidents:', err);
      }
    }
    fetchIncidents();
  }, []);

  const calculateRoutes = useCallback(async () => {
    if (!origin || !destination) return;

    setIsLoading(true);
    setError(null);
    setRoutes([]);
    setSelectedRoute(null);

    try {
      const calculatedRoutes = await getRoutes(origin, destination, true);
      setRoutes(calculatedRoutes);
      if (calculatedRoutes.length > 0) {
        setSelectedRoute(calculatedRoutes[0]);
        setActivePanel('routes');
      }
    } catch (err) {
      console.error('Route calculation error:', err);
      setError(err instanceof Error ? err.message : 'Failed to calculate routes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [origin, destination]);

  const handleMapClick = useCallback(
    (coords: Coordinates) => {
      if (!origin) {
        setOrigin(coords);
      } else if (!destination) {
        setDestination(coords);
      }
    },
    [origin, destination]
  );

  const handleClear = useCallback(() => {
    setOrigin(null);
    setDestination(null);
    setRoutes([]);
    setSelectedRoute(null);
    setError(null);
    setActivePanel('search');
  }, []);

  const handleIncidentReported = useCallback((incident: Incident) => {
    setIncidents((prev) => [incident, ...prev]);
    setShowIncidentReporter(false);
  }, []);

  return (
    <div className="min-h-screen bg-night-950 text-white">
      <main className="h-screen w-screen overflow-hidden flex flex-col relative">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.08),transparent_45%),radial-gradient(circle_at_bottom,rgba(34,211,238,0.08),transparent_45%)]" />
        </div>

        <Header onReportIncident={() => setShowIncidentReporter(true)} />

        <div className="flex-1 flex relative">
          <div className="flex-1 relative">
            <Map
              origin={origin}
              destination={destination}
              routes={routes}
              selectedRoute={selectedRoute}
              incidents={incidents}
              onMapClick={handleMapClick}
              onRouteSelect={setSelectedRoute}
            />

            {selectedRoute && (
              <div className="absolute left-6 top-6 z-10 w-[320px] glass-panel rounded-2xl border border-white/10 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Active route</p>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-300">{selectedRoute.name}</p>
                    <p className="text-lg font-semibold text-white">
                      {formatDuration(selectedRoute.totalDuration)} ·{' '}
                      {formatDistance(selectedRoute.totalDistance)}
                    </p>
                  </div>
                  {selectedScore !== null && (
                    <div className="rounded-full border border-safe-500/40 bg-safe-500/15 px-3 py-1 text-xs text-safe-300">
                      {selectedScore}% Safe
                    </div>
                  )}
                </div>
              </div>
            )}

            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-dark-900/80 backdrop-blur-sm flex items-center justify-center z-20"
                >
                  <LoadingSpinner text="Finding safest routes..." />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.aside
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            className="w-[480px] glass-panel border-l border-white/10 flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-white/10">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs text-slate-400">Active routes</p>
                  <p className="text-lg font-semibold text-white mt-1">{routes.length || 0}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs text-slate-400">Safety score</p>
                  <p className="text-lg font-semibold text-white mt-1">
                    {selectedScore !== null ? `${selectedScore}%` : '--'}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs text-slate-400">Reports nearby</p>
                  <p className="text-lg font-semibold text-white mt-1">{incidents.length || 0}</p>
                </div>
              </div>
            </div>

            <div className="flex border-b border-white/10">
              {[
                { id: 'search', label: '🔍 Search' },
                { id: 'routes', label: '🛣️ Routes', disabled: routes.length === 0 },
                { id: 'safety', label: '🛡️ Safety', disabled: !selectedRoute },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => !tab.disabled && setActivePanel(tab.id as any)}
                  disabled={tab.disabled}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors
                    ${
                      activePanel === tab.id
                        ? 'text-brand-400 border-b-2 border-brand-500 bg-brand-500/10'
                        : 'text-slate-400 hover:text-white'
                    }
                    ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                {activePanel === 'search' && (
                  <motion.div
                    key="search"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <SearchPanel
                      origin={origin}
                      destination={destination}
                      onOriginChange={setOrigin}
                      onDestinationChange={setDestination}
                      onCalculateRoutes={calculateRoutes}
                      onClear={handleClear}
                      isLoading={isLoading}
                      error={error}
                    />
                  </motion.div>
                )}

                {activePanel === 'routes' && routes.length > 0 && (
                  <motion.div
                    key="routes"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <RouteComparison
                      routes={routes}
                      selectedRoute={selectedRoute}
                      onSelectRoute={setSelectedRoute}
                    />
                  </motion.div>
                )}

                {activePanel === 'safety' && selectedRoute && (
                  <motion.div
                    key="safety"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <SafetyScore route={selectedRoute} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="p-4 bg-danger-500/15 border-t border-danger-500/30"
                >
                  <p className="text-danger-300 text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        </div>

        <button
          onClick={() => setShowIncidentReporter(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-danger-500/90 px-5 py-3 text-sm font-semibold text-white shadow-danger transition hover:bg-danger-500"
        >
          SOS
          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
        </button>

        <AnimatePresence>
          {showIncidentReporter && (
            <IncidentReporter
              onClose={() => setShowIncidentReporter(false)}
              onReport={handleIncidentReported}
            />
          )}
        </AnimatePresence>
      </main>

      <section className="px-10 py-16 bg-night-900/80 border-t border-white/10">
        <div className="max-w-6xl mx-auto grid grid-cols-3 gap-6">
          {[
            {
              title: 'Safety Playbook',
              description:
                'Personalized guidance based on lighting, crowd reports, and time of day.',
              icon: '🧭',
            },
            {
              title: 'Live Community Shield',
              description:
                'Verified reports surface risky zones and highlight safe corridors.',
              icon: '🛡️',
            },
            {
              title: 'NightLight Intelligence',
              description:
                'Streetlight insights from NASA VIIRS enhance every route suggestion.',
              icon: '🛰️',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glass"
            >
              <div className="text-3xl">{item.icon}</div>
              <h3 className="mt-4 text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-10 py-16 bg-night-950">
        <div className="max-w-6xl mx-auto grid grid-cols-[1.1fr_0.9fr] gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Safety toolkit</p>
            <h2 className="mt-4 text-3xl font-semibold text-white">
              Built for confidence on every night journey.
            </h2>
            <p className="mt-4 text-slate-300">
              NightLight combines real-time community data with lighting intelligence to
              recommend safer routes, share travel tips, and flag zones that need attention.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                'Share trip progress with trusted contacts.',
                'Auto-alerts when routes pass low-light zones.',
                'Crowd-verified reports with severity scoring.',
                'Safety check-ins for long rides.',
              ].map((tip) => (
                <div key={tip} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-200">{tip}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-brand-500/20 via-transparent to-cyan-500/10 p-8 shadow-glass">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Impact snapshot</p>
            <div className="mt-6 space-y-4">
              {[
                { label: 'Community reports verified', value: '18,420' },
                { label: 'Night routes optimized', value: '94,110' },
                { label: 'Potential risky turns flagged', value: '3,250' },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">{stat.label}</span>
                  <span className="text-lg font-semibold text-white">{stat.value}</span>
                </div>
              ))}
            </div>
            <button className="mt-8 w-full rounded-xl bg-brand-500 py-3 text-sm font-semibold text-white shadow-glow hover:bg-brand-400 transition">
              Join the safety network
            </button>
          </div>
        </div>
      </section>

      <section className="px-10 py-16 bg-night-900/80 border-t border-white/10">
        <div className="max-w-6xl mx-auto grid grid-cols-3 gap-6">
          {[
            {
              title: 'Safety tips',
              items: [
                'Avoid shortcuts in low-light areas.',
                'Stay within well-lit main roads.',
                'Keep trusted contacts on speed dial.',
              ],
            },
            {
              title: 'Preparedness',
              items: [
                'Charge devices before night travel.',
                'Carry a personal safety alarm.',
                'Use in-app check-ins for long routes.',
              ],
            },
            {
              title: 'Community care',
              items: [
                'Report broken streetlights quickly.',
                'Verify incidents to boost trust.',
                'Share safe corridors with others.',
              ],
            },
          ].map((section) => (
            <div key={section.title} className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-semibold text-white">{section.title}</h3>
              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                {section.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-brand-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
