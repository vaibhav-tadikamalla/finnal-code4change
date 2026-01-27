'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-dark-900 px-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center"
      >
        <h2 className="text-2xl font-semibold text-white mb-2">Something went wrong</h2>
        <p className="text-sm text-gray-400 mb-6">
          We hit an unexpected issue while loading NightLight. Please try again.
        </p>
        <button
          onClick={reset}
          className="px-5 py-2.5 rounded-lg bg-primary-500 text-dark-900 font-medium hover:bg-primary-400 transition-colors"
        >
          Try again
        </button>
      </motion.div>
    </div>
  );
}
