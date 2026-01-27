'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Moon, AlertTriangle, Info, Menu, X } from 'lucide-react';
import { useApp } from '@/components/AppContext';

interface HeaderProps {
  onReportIncident: () => void;
}

export default function Header({ onReportIncident }: HeaderProps) {
  const [showInfo, setShowInfo] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isLoggedIn, toggleSafetyHub } = useApp();

  return (
    <>
      <header className="glass-panel border-b border-white/10 px-4 py-3 flex items-center justify-between z-50">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Moon className="w-8 h-8 text-brand-400" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-safe-500 rounded-full animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              Night<span className="text-brand-400">Light</span>
            </h1>
            <p className="text-xs text-gray-400">SafeRouting</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <nav className="flex items-center gap-3 text-xs text-slate-300">
            <Link className="hover:text-white" href="/safety-insights">
              Safety Insights
            </Link>
            <span className="text-slate-600">•</span>
            <Link className="hover:text-white" href="/data-sources">
              Data Sources
            </Link>
            <span className="text-slate-600">•</span>
            <Link className="hover:text-white" href="/mission">
              Mission
            </Link>
          </nav>
          <div className="flex items-center gap-2 px-3 py-1.5 glass-pill rounded-full">
            <span className="text-xs text-slate-300">Powered by</span>
            <span className="text-xs font-medium text-brand-300">NASA VIIRS</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5">
            <span className="h-2 w-2 rounded-full bg-safe-500 animate-pulse" />
            <span className="text-xs text-slate-300">Live safety feed</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5">
            <span className="text-xs text-slate-300">Vijayawada, IN</span>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onReportIncident}
            className="flex items-center gap-2 px-4 py-2 bg-danger-500/15 text-danger-300 
                       rounded-xl border border-danger-500/40 hover:bg-danger-500/25 transition-colors shadow-danger"
          >
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm font-medium">Report Unsafe Area</span>
          </motion.button>

          <button
            onClick={toggleSafetyHub}
            className="px-3 py-2 rounded-xl border border-brand-500/40 bg-brand-500/15 text-xs text-brand-100 hover:bg-brand-500/25 transition"
          >
            Safety Hub
          </button>

          {isLoggedIn && (
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-safe-500 animate-pulse" />
              <div className="h-7 w-7 rounded-full bg-brand-500/30 flex items-center justify-center text-xs text-white">
                P
              </div>
              <span className="text-xs text-slate-200">Priya</span>
            </div>
          )}

          <button
            onClick={() => setShowInfo(true)}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-gray-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden glass-panel border-b border-white/10 p-4 space-y-3"
        >
          <button
            onClick={() => {
              onReportIncident();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-4 py-3 bg-danger-500/15 text-danger-300 
                       rounded-xl border border-danger-500/40"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Report Unsafe Area</span>
          </button>
          <button
            onClick={() => {
              setShowInfo(true);
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-4 py-3 bg-white/5 text-gray-300 
                       rounded-xl border border-white/10"
          >
            <Info className="w-4 h-4" />
            <span>About NightLight</span>
          </button>
          <button
            onClick={() => {
              toggleSafetyHub();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-4 py-3 bg-brand-500/15 text-brand-100 
                       rounded-xl border border-brand-500/40"
          >
            <span>Open Safety Hub</span>
          </button>
        </motion.div>
      )}

      {showInfo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowInfo(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel rounded-2xl border border-white/10 p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <Moon className="w-8 h-8 text-brand-400" />
              <h2 className="text-xl font-bold">About NightLight</h2>
            </div>

            <div className="space-y-4 text-gray-300 text-sm">
              <p>
                <strong className="text-white">NightLight SafeRouting</strong> uses NASA VIIRS 
                satellite nighttime imagery to identify well-lit streets and help you navigate 
                safely after dark.
              </p>

              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="font-medium text-white mb-2">How it works:</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-brand-400">🛰️</span>
                    <span>Satellite captures nighttime light emissions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-brand-400">🗺️</span>
                    <span>We map light intensity to road segments</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-brand-400">🧠</span>
                    <span>AI calculates safety scores per route</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-brand-400">👥</span>
                    <span>Crowd reports enhance real-time accuracy</span>
                  </li>
                </ul>
              </div>

              <p className="text-xs text-gray-500">
                Built for Code4Change 2024 | VIT-AP University
              </p>
            </div>

            <button
              onClick={() => setShowInfo(false)}
              className="mt-6 w-full py-3 bg-brand-500 text-white rounded-xl font-medium 
                         hover:bg-brand-400 transition-colors shadow-glow"
            >
              Got it!
            </button>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
