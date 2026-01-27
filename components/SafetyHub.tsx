'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Share2,
  ShieldAlert,
  Timer,
  UserPlus,
  ClipboardCopy,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';
import LiveFeed from '@/components/LiveFeed';
import type { Incident } from '@/types';

interface SafetyHubProps {
  incidents?: Incident[];
  isLiveDataAvailable?: boolean;
}

export default function SafetyHub({
  incidents = [],
  isLiveDataAvailable = true,
}: SafetyHubProps) {
  const { isSafetyHubOpen, toggleSafetyHub, activeMode, setActiveMode, triggerFakeLogin } =
    useApp();
  const [showShareModal, setShowShareModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [copied, setCopied] = useState(false);

  const liveLink = useMemo(
    () => `https://nightlight.app/live/${Math.random().toString(36).slice(2, 10)}`,
    []
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(liveLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCheckIn = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <>
      <AnimatePresence>
        {isSafetyHubOpen && (
          <motion.aside
            initial={{ x: 420, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 420, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22 }}
            className="fixed right-6 top-24 z-40 hidden h-[calc(100vh-6rem)] w-[420px] rounded-3xl border border-white/10 bg-night-900/80 p-5 shadow-glass backdrop-blur-2xl lg:block"
          >
            <header className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Safety hub</p>
                <h2 className="text-lg font-semibold text-white mt-2">Live operations</h2>
              </div>
              <button
                onClick={toggleSafetyHub}
                className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="mt-4 flex items-center gap-2">
              {['navigation', 'social', 'emergency'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setActiveMode(mode as typeof activeMode)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition border ${
                    activeMode === mode
                      ? 'border-brand-500/50 bg-brand-500/15 text-brand-100'
                      : 'border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              <LiveFeed incidents={incidents} isLive={isLiveDataAvailable} />

              {!isLiveDataAvailable && (
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-300">
                  Live reports are unavailable. Safety signals are based on historical patterns.
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-white">Safety toolkit</p>
                <p className="mt-1 text-xs text-slate-400">
                  Quick actions connected to your live route.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setShowShareModal(true)}
                    className="flex flex-col items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:border-brand-500/40"
                  >
                    <Share2 className="h-4 w-4 text-brand-300" />
                    <div>
                      <p className="text-xs font-semibold text-white">Share Trip</p>
                      <p className="text-[11px] text-slate-400">Copy live link</p>
                    </div>
                  </button>
                  <button
                    onClick={handleCheckIn}
                    className="flex flex-col items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:border-brand-500/40"
                  >
                    <Timer className="h-4 w-4 text-action-400" />
                    <div>
                      <p className="text-xs font-semibold text-white">Safety Check-In</p>
                      <p className="text-[11px] text-slate-400">15 min timer</p>
                    </div>
                  </button>
                  <button
                    onClick={triggerFakeLogin}
                    className="flex flex-col items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:border-brand-500/40"
                  >
                    <UserPlus className="h-4 w-4 text-safe-400" />
                    <div>
                      <p className="text-xs font-semibold text-white">Join Network</p>
                      <p className="text-[11px] text-slate-400">Connect now</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveMode('emergency')}
                    className="flex flex-col items-start gap-3 rounded-xl border border-danger-500/40 bg-danger-500/10 p-3 text-left hover:bg-danger-500/20"
                  >
                    <ShieldAlert className="h-4 w-4 text-danger-400" />
                    <div>
                      <p className="text-xs font-semibold text-white">SOS Mode</p>
                      <p className="text-[11px] text-slate-400">Emergency controls</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSafetyHubOpen && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            className="fixed bottom-4 left-4 right-4 z-40 rounded-3xl border border-white/10 bg-night-900/90 p-4 backdrop-blur-2xl lg:hidden"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Safety Hub</p>
              <button
                onClick={toggleSafetyHub}
                className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3">
              <LiveFeed incidents={incidents} isLive={isLiveDataAvailable} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-night-900 p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Share Trip</h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                Copy this live tracking link to share your trip.
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
                <span className="truncate">{liveLink}</span>
                <button
                  onClick={handleCopy}
                  className="ml-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200"
                >
                  <ClipboardCopy className="h-3 w-3" />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-full border border-white/10 bg-night-900/90 px-4 py-2 text-xs text-slate-200"
          >
            <CheckCircle2 className="h-4 w-4 text-safe-400" />
            Timer set for 15 mins
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
