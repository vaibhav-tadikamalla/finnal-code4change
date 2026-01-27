'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Navigation, X, Loader2, LocateFixed } from 'lucide-react';
import { Coordinates } from '@/types';

interface SearchPanelProps {
  origin: Coordinates | null;
  destination: Coordinates | null;
  onOriginChange: (coords: Coordinates | null) => void;
  onDestinationChange: (coords: Coordinates | null) => void;
  onCalculateRoutes: () => void;
  onClear: () => void;
  isLoading: boolean;
  error?: string | null;
}

const QUICK_LOCATIONS = [
  { name: 'Benz Circle', lat: 16.5193, lng: 80.6305 },
  { name: 'Vijayawada Junction', lat: 16.5175, lng: 80.6198 },
  { name: 'PVP Square Mall', lat: 16.4945, lng: 80.6520 },
  { name: 'MG Road', lat: 16.5085, lng: 80.6420 },
  { name: 'Besant Road', lat: 16.5122, lng: 80.6285 },
  { name: 'Kanaka Durga Temple', lat: 16.5178, lng: 80.6085 },
];

export default function SearchPanel({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  onCalculateRoutes,
  onClear,
  isLoading,
  error,
}: SearchPanelProps) {
  const [originSearch, setOriginSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [searchingOrigin, setSearchingOrigin] = useState(false);
  const [searchingDest, setSearchingDest] = useState(false);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const geocodeAddress = async (query: string): Promise<Coordinates | null> => {
    try {
      const response = await fetch(`/api/geocode?query=${encodeURIComponent(query)}`);
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || 'Geocoding failed');
      }
      const data = await response.json();
      return data.coordinates;
    } catch (error) {
      console.error('Geocoding error:', error);
      setLocalError(
        error instanceof Error ? error.message : 'Unable to search this address.'
      );
      return null;
    }
  };

  const handleOriginSearch = async () => {
    if (!originSearch.trim()) return;
    setLocalError(null);
    setSearchingOrigin(true);
    const coords = await geocodeAddress(`${originSearch}, Vijayawada`);
    if (coords) {
      onOriginChange(coords);
      setShowOriginSuggestions(false);
    }
    setSearchingOrigin(false);
  };

  const handleDestSearch = async () => {
    if (!destSearch.trim()) return;
    setLocalError(null);
    setSearchingDest(true);
    const coords = await geocodeAddress(`${destSearch}, Vijayawada`);
    if (coords) {
      onDestinationChange(coords);
      setShowDestSuggestions(false);
    }
    setSearchingDest(false);
  };

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setGettingLocation(true);
    setLocalError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onOriginChange({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setOriginSearch('📍 Current Location');
        setGettingLocation(false);
      },
      (error) => {
        console.error('Location error:', error);
        alert('Unable to get your location. Please enable location services.');
        setGettingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  }, [onOriginChange]);

  const getFilteredSuggestions = (query: string) => {
    if (!query.trim()) return QUICK_LOCATIONS;
    return QUICK_LOCATIONS.filter((loc) =>
      loc.name.toLowerCase().includes(query.toLowerCase())
    );
  };

  const canCalculate =
    !isLoading &&
    ((origin && destination) ||
      (originSearch.trim().length > 0 && destSearch.trim().length > 0));

  const handleFindRoutes = async () => {
    setLocalError(null);

    let nextOrigin = origin;
    let nextDestination = destination;

    if (!nextOrigin && originSearch.trim()) {
      const coords = await geocodeAddress(`${originSearch}, Vijayawada`);
      if (coords) {
        onOriginChange(coords);
        nextOrigin = coords;
      }
    }

    if (!nextDestination && destSearch.trim()) {
      const coords = await geocodeAddress(`${destSearch}, Vijayawada`);
      if (coords) {
        onDestinationChange(coords);
        nextDestination = coords;
      }
    }

    if (!nextOrigin || !nextDestination) {
      setLocalError('Please select valid origin and destination locations.');
      return;
    }

    onCalculateRoutes();
  };

  return (
    <div className="p-4 space-y-5">
      {(error || localError) && (
        <div className="rounded-xl border border-danger-500/40 bg-danger-500/10 px-4 py-3 text-xs text-danger-300">
          {localError || error}
        </div>
      )}
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Plan Your Safe Route</h2>
          <span className="glass-pill rounded-full px-3 py-1 text-xs text-brand-200">
            Night mode
          </span>
        </div>
        <p className="text-sm text-slate-400 mt-2">
          Prioritize well-lit streets, verified reports, and safer turns.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={getCurrentLocation}
          disabled={gettingLocation}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 hover:border-white/20 hover:bg-white/10 transition"
        >
          {gettingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
          Current location
        </button>
        <button
          onClick={handleOriginSearch}
          disabled={searchingOrigin || !originSearch.trim()}
          className="flex items-center justify-center gap-2 rounded-xl border border-brand-500/40 bg-brand-500/15 px-3 py-2 text-xs text-brand-100 hover:bg-brand-500/25 transition"
        >
          {searchingOrigin ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Find start
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs text-slate-400 mb-2">Quick origin</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_LOCATIONS.slice(0, 4).map((loc) => (
              <button
                key={`origin-${loc.name}`}
                onClick={() => {
                  onOriginChange({ lat: loc.lat, lng: loc.lng });
                  setOriginSearch(loc.name);
                }}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 hover:border-brand-500/40 hover:text-white transition"
              >
                {loc.name}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs text-slate-400 mb-2">Quick destination</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_LOCATIONS.slice(2, 6).map((loc) => (
              <button
                key={`dest-${loc.name}`}
                onClick={() => {
                  onDestinationChange({ lat: loc.lat, lng: loc.lng });
                  setDestSearch(loc.name);
                }}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 hover:border-brand-500/40 hover:text-white transition"
              >
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <div className="w-3 h-3 bg-safe-500 rounded-full" />
            Starting Point
          </label>
          <div className="relative">
            <input
              type="text"
              value={originSearch}
              onChange={(e) => {
                setLocalError(null);
                setOriginSearch(e.target.value);
                setShowOriginSuggestions(true);
              }}
              onFocus={() => setShowOriginSuggestions(true)}
              onKeyDown={(e) => e.key === 'Enter' && handleOriginSearch()}
              placeholder="Search or click on map..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-20
                         text-white placeholder-slate-500 focus:border-brand-500 
                         focus:ring-2 focus:ring-brand-500/20 transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <button
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                className="p-2 text-slate-400 hover:text-brand-400 transition-colors"
                title="Use current location"
              >
                {gettingLocation ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LocateFixed className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={handleOriginSearch}
                disabled={searchingOrigin}
                className="p-2 text-slate-400 hover:text-brand-400 transition-colors"
              >
                {searchingOrigin ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </div>

            {showOriginSuggestions && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 bg-night-800 border 
                           border-white/10 rounded-xl shadow-xl z-10 max-h-48 overflow-y-auto"
              >
                {getFilteredSuggestions(originSearch).map((loc) => (
                  <button
                    key={loc.name}
                    onClick={() => {
                      onOriginChange({ lat: loc.lat, lng: loc.lng });
                      setOriginSearch(loc.name);
                      setShowOriginSuggestions(false);
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-slate-200 
                               hover:bg-white/5 flex items-center gap-3 transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-slate-500" />
                    {loc.name}
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {origin && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                📍 {origin.lat.toFixed(4)}, {origin.lng.toFixed(4)}
              </span>
              <button
                onClick={() => {
                  onOriginChange(null);
                  setOriginSearch('');
                }}
                className="text-danger-400 hover:text-danger-300"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            <div className="w-3 h-3 bg-danger-500 rounded-full" />
            Destination
          </label>
          <div className="relative">
            <input
              type="text"
              value={destSearch}
              onChange={(e) => {
                setLocalError(null);
                setDestSearch(e.target.value);
                setShowDestSuggestions(true);
              }}
              onFocus={() => setShowDestSuggestions(true)}
              onKeyDown={(e) => e.key === 'Enter' && handleDestSearch()}
              placeholder="Where are you going?"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12
                         text-white placeholder-slate-500 focus:border-brand-500 
                         focus:ring-2 focus:ring-brand-500/20 transition-all"
            />
            <button
              onClick={handleDestSearch}
              disabled={searchingDest}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 
                         hover:text-brand-400 transition-colors"
            >
              {searchingDest ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </button>

            {showDestSuggestions && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 bg-night-800 border 
                           border-white/10 rounded-xl shadow-xl z-10 max-h-48 overflow-y-auto"
              >
                {getFilteredSuggestions(destSearch).map((loc) => (
                  <button
                    key={loc.name}
                    onClick={() => {
                      onDestinationChange({ lat: loc.lat, lng: loc.lng });
                      setDestSearch(loc.name);
                      setShowDestSuggestions(false);
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-slate-200 
                               hover:bg-white/5 flex items-center gap-3 transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-slate-500" />
                    {loc.name}
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {destination && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                📍 {destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}
              </span>
              <button
                onClick={() => {
                  onDestinationChange(null);
                  setDestSearch('');
                }}
                className="text-danger-400 hover:text-danger-300"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3 pt-4">
        <motion.button
          whileHover={{ scale: canCalculate ? 1.02 : 1 }}
          whileTap={{ scale: canCalculate ? 0.98 : 1 }}
          onClick={handleFindRoutes}
          disabled={!canCalculate}
          className={`w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2
                      transition-all ${
                        canCalculate
                          ? 'bg-action-500 text-night-900 hover:bg-action-400 shadow-glow'
                          : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                      }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Finding Safest Routes...
            </>
          ) : (
            <>
              <Navigation className="w-5 h-5" />
              Find Safe Routes
            </>
          )}
        </motion.button>

        {(origin || destination) && (
          <button
            onClick={onClear}
            className="w-full py-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {localError && (
        <div className="rounded-xl border border-danger-500/40 bg-danger-500/10 px-4 py-3 text-xs text-danger-300">
          {localError}
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-white">Night safety tips</p>
          <span className="text-xs text-slate-400">Updated hourly</span>
        </div>
        <ul className="space-y-2 text-xs text-slate-300">
          <li className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-safe-500" />
            Stay on well-lit main roads whenever possible.
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-action-500" />
            Share your ETA with a trusted contact.
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-danger-500" />
            Avoid shortcuts through unlit lanes.
          </li>
        </ul>
      </div>

      <TimeOfDayInfo />
    </div>
  );
}

function TimeOfDayInfo() {
  const [sunData, setSunData] = useState<{
    isNight: boolean;
    sunrise: string;
    sunset: string;
    currentTime?: string;
    streetlightsExpected?: string;
  } | null>(null);

  useEffect(() => {
    const fetchSunData = async () => {
      try {
        const response = await fetch('/api/sun-times');
        const data = await response.json();
        setSunData(data);
      } catch (error) {
        console.error('Failed to fetch sun times:', error);
      }
    };
    fetchSunData();
  }, []);

  const isNight = sunData?.isNight ?? (new Date().getHours() < 6 || new Date().getHours() >= 18);

  return (
    <div
      className={`mt-6 p-4 rounded-2xl border ${
        isNight
          ? 'bg-brand-500/10 border-brand-500/30'
          : 'bg-action-500/10 border-action-500/30'
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{isNight ? '🌙' : '☀️'}</span>
        <div>
          <p className="text-sm font-medium text-white">
            {isNight ? 'Nighttime Mode Active' : 'Daytime Mode'}
          </p>
          <p className="text-xs text-slate-300">
            {isNight
              ? 'Street lighting analysis enabled. Routes optimized for well-lit paths.'
              : 'Lighting less critical during day. Standard route optimization.'}
          </p>
          {sunData && (
            <p className="text-[11px] text-slate-400 mt-1">
              Sunrise {sunData.sunrise} • Sunset {sunData.sunset}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
