'use client';

import { motion } from 'framer-motion';
import type { Incident } from '@/types';

interface LiveFeedProps {
  incidents?: Incident[];
  isLive?: boolean;
}

function formatRelativeTime(timestamp?: string) {
  if (!timestamp) return 'Just now';
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.max(1, Math.round(diffMs / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

export default function LiveFeed({ incidents = [], isLive = true }: LiveFeedProps) {
  const feedItems = incidents.slice(0, 6).map((incident) => ({
    id: incident.id,
    type: incident.severity === 'high' ? 'alert' : 'safe',
    text: `${incident.type.replace('_', ' ')} reported`,
    time: formatRelativeTime(incident.reported_at),
  }));

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Live community pulse</p>
          <p className="text-sm text-white mt-2">Realtime safety updates</p>
        </div>
        <span className="flex items-center gap-2 text-xs text-slate-300">
          <span
            className={`h-2 w-2 rounded-full ${
              isLive ? 'bg-safe-500 animate-pulse' : 'bg-slate-500'
            }`}
          />
          {isLive ? 'Live' : 'Historical'}
        </span>
      </div>

      <div className="mt-4 max-h-40 overflow-y-auto pr-2 space-y-2">
        {feedItems.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-xs text-slate-300">
            No recent community reports available. Showing historical patterns only.
          </div>
        ) : (
          feedItems.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
            >
              <div className="flex items-start gap-2">
                <span
                  className={`mt-1 h-2 w-2 rounded-full ${
                    item.type === 'alert' ? 'bg-danger-500 animate-pulse' : 'bg-safe-500'
                  }`}
                />
                <p className="text-xs text-slate-200">{item.text}</p>
              </div>
              <span className="text-[11px] text-slate-400 whitespace-nowrap">{item.time}</span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
