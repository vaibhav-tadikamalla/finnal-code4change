'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import SafetyHub from '@/components/SafetyHub';
import { useApp } from '@/components/AppContext';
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
  const { toggleSafetyHub } = useApp();
  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [destination, setDestination] = useState<Coordinates | null>(null);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showIncidentReporter, setShowIncidentReporter] = useState(false);
  const [activePanel, setActivePanel] = useState<'search' | 'routes' | 'safety'>('search');

  const [clock, setClock] = useState<string>(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  );

  const isLiveDataAvailable = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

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
    const interval = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      );
    }, 60000);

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

    return () => clearInterval(interval);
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

        <button
          onClick={toggleSafetyHub}
          className="fixed bottom-24 right-6 z-40 rounded-full border border-brand-500/40 bg-brand-500/20 px-4 py-2 text-xs text-brand-100 hover:bg-brand-500/30 lg:hidden"
        >
          Open Safety Hub
        </button>

        <SafetyHub incidents={incidents} isLiveDataAvailable={isLiveDataAvailable} />
      </main>

      <div className="sticky top-4 z-30 mx-auto mt-6 w-full max-w-6xl px-8">
        <div className="glass-panel rounded-2xl border border-white/10 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">City: Vijayawada</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Local time: {clock}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Overall safety index: {selectedScore !== null ? `${selectedScore}%` : '—'}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              Data mode: {isLiveDataAvailable ? 'Live + historical' : 'Historical only'}
            </span>
          </div>
        </div>
      </div>

      <section className="px-8 py-16 bg-night-950 border-t border-white/10">
        <div className="max-w-6xl mx-auto grid gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
              Why night safety matters
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-white">
              Night travel is different. The risks are real, and they are preventable.
            </h2>
            <p className="mt-4 text-slate-300 leading-relaxed">
              In many Indian cities, the safest route after dark is rarely the shortest one.
              Women often move through inner lanes, bus stops, flyovers, canal roads, and
              railway-adjacent streets where lighting drops, footfall reduces, and help is harder
              to reach. These environments create gaps in visibility, fewer bystanders, and longer
              response times. NightLight is built to recognize those gaps and guide women along
              routes that feel safer, better lit, and more supported.
            </p>
          </div>
        </div>
      </section>

      <section className="px-8 py-16 bg-night-900/70 border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
                The reality in numbers
              </p>
              <h2 className="mt-4 text-3xl font-semibold text-white">
                Official reports highlight the scale. Underreporting means the reality is larger.
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-sm">
              All figures below are reported cases (police-registered). Actual incidence is higher.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm text-slate-300">Reported rape cases in India</p>
              <p className="mt-3 text-3xl font-semibold text-white">≈ 3–4 per hour</p>
              <p className="mt-3 text-xs text-slate-400">
                Based on NCRB Crime in India 2021–2022 annual totals (≈31–32k/year).
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm text-slate-300">Reported crimes against women</p>
              <p className="mt-3 text-3xl font-semibold text-white">≈ 51 per hour</p>
              <p className="mt-3 text-xs text-slate-400">
                NCRB 2022 total ≈445,256 incidents across India.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm text-slate-300">Reported harassment incidents</p>
              <p className="mt-3 text-3xl font-semibold text-white">≈ 9–10 per hour</p>
              <p className="mt-3 text-xs text-slate-400">
                Based on NCRB “assault with intent to outrage modesty” share (≈18.7%).
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm text-slate-300">Estimated underreporting</p>
              <p className="mt-3 text-3xl font-semibold text-white">≈ 70%–90% unreported</p>
              <p className="mt-3 text-xs text-slate-400">
                Reporting varies by region and incident type. Multiple studies show large gaps.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm text-slate-300">Why reporting remains low</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li>Fear of retaliation or social stigma</li>
                <li>Distrust in police response or fear of not being believed</li>
                <li>Family or social pressure to settle privately</li>
                <li>Complex legal processes and slow case timelines</li>
                <li>Lack of awareness about legal recourse or support services</li>
              </ul>
            </div>
          </div>

          <p className="mt-8 text-xs text-slate-400">
            Sources: NCRB Crime in India 2021–2022, NFHS-5, UN Women, and peer-reviewed studies.
            Figures shown are reported incidents; actual prevalence is higher. See
            <a className="text-brand-300 hover:text-brand-200" href="/data-sources">
              {' '}data sources
            </a>
            .
          </p>
        </div>
      </section>

      <section className="px-8 py-16 bg-night-950 border-t border-white/10">
        <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
              Why dark streets increase risk
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-white">
              Low lighting and low footfall reduce visibility, support, and response time.
            </h2>
            <p className="mt-4 text-slate-300 leading-relaxed">
              Poor lighting reduces visibility and makes it harder for bystanders to notice or
              intervene. Low footfall means fewer witnesses and slower assistance. Shortest routes
              often cut through underpasses, isolated service roads, or dimly lit shortcuts. At
              night, safety-first navigation means avoiding those stretches and choosing routes
              where streetlights, open shops, and other commuters create a safer environment.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">NightLight safer-route philosophy</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>Prioritize well-lit corridors over shortest paths.</li>
              <li>Use crowd presence and report density to avoid isolated areas.</li>
              <li>Surface safer alternatives even if they are slightly longer.</li>
              <li>Reduce reliance on assumptions by using live safety signals.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="px-8 py-16 bg-night-900/70 border-t border-white/10">
        <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">How NightLight works</p>
            <h2 className="mt-4 text-3xl font-semibold text-white">
              Safety-first routing built on multiple signals.
            </h2>
            <p className="mt-4 text-slate-300">
              NightLight blends lighting intensity, crowd presence, and report density to suggest
              safer routes. The system weighs these signals alongside time of day to highlight
              corridors that are better lit, more active, and more likely to feel safe.
            </p>
          </div>
          <div className="grid gap-4">
            {[
              'Lighting intensity from satellite and street data',
              'Crowd presence based on time-of-day activity patterns',
              'Reported incidents and community confirmations',
              'Safety-first routing logic that favors visibility over speed',
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-8 py-16 bg-night-950 border-t border-white/10">
        <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
              Why traditional maps fail at night
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-white">
              Speed-only routing ignores safety, visibility, and social context.
            </h2>
            <p className="mt-4 text-slate-300">
              Traditional navigation optimizes for time and distance. It does not measure street
              lighting, crowd presence, or safety reports. At night, that can route women through
              isolated lanes or dim service roads because they are technically faster. NightLight
              adds the missing context so navigation reflects real-world safety.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">Night safety gaps in common maps</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>Optimizes for speed, not safety</li>
              <li>No awareness of lighting conditions</li>
              <li>Ignores local safety reports</li>
              <li>One-size-fits-all routing</li>
              <li>Gender-blind navigation assumptions</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
