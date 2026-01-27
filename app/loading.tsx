'use client';

import LoadingSpinner from '@/components/LoadingSpinner';

export default function Loading() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-dark-900">
      <LoadingSpinner text="Preparing NightLight..." size="lg" />
    </div>
  );
}
