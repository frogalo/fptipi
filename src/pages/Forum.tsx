import React from 'react';
import ForumSection from '@/features/forum/ForumSection';
import Footer from '@/components/Footer';

export default function ForumPage() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 text-txt font-sans">
      <ForumSection />

      <Footer>
        FPTiTI · forum porad egzaminacyjnych
      </Footer>
    </div>
  );
}
