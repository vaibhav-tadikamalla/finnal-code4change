'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-dark-900 px-6">
      <div className="max-w-md w-full text-center bg-white/5 border border-white/10 rounded-2xl p-8">
        <h2 className="text-3xl font-semibold text-white mb-2">404</h2>
        <p className="text-sm text-gray-400 mb-6">This page could not be found.</p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-primary-500 text-dark-900 font-medium hover:bg-primary-400 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
