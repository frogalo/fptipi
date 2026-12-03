import React from 'react';
import { Link } from 'react-router-dom';
import ForumSection from '@/features/forum/ForumSection';
import Footer from '@/components/Footer';

export default function ForumPage() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 text-txt font-sans">
      {/* Pasek powrotu */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-sm sm:text-base text-amber hover:underline group"
        >
          <span>&larr;</span>
          <span>Wróć do spisu treści</span>
        </Link>
        <Link
          to="/nauka"
          className="font-mono text-sm text-muted hover:text-amber transition-colors"
        >
          Fiszki & Test &rarr;
        </Link>
      </div>

      <ForumSection />

      <Footer>
        FPTiTI · Forum Wskazówek i Doświadczeń Egzaminacyjnych
      </Footer>
    </div>
  );
}
