import React from 'react';
import { Radio } from 'react-next-loader';

interface PageLoaderProps {
  message?: string;
}

export default function PageLoader({ message = 'Ładowanie materiałów…' }: PageLoaderProps) {
  return (
    <div role="status" aria-live="polite" className="fixed inset-0 flex flex-col items-center justify-center bg-ink/90 backdrop-blur-xs z-50 transition-opacity duration-200">
      <span aria-hidden="true">
        <Radio
          size="lg"
          color="var(--color-amber)"
          speed={0.4}
          role="presentation"
          aria-live="off"
          aria-busy={false}
          aria-hidden="true"
          aria-label="Ładowanie"
        />
      </span>
      {message && (
        <div className="mt-4 font-mono text-sm sm:text-base text-amber tracking-[0.08em] font-semibold">
          {message}
        </div>
      )}
    </div>
  );
}

