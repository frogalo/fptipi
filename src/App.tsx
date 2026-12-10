import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import FloatingNav from '@/components/FloatingNav';
import GridShaderBackground from '@/components/GridShaderBackground';
import AppRoutes from '@/router/routes';
import { ThemeProvider } from '@/context/ThemeContext';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Przewija na górę po zmianie trasy albo do kotwicy z hasha.
 * Loader pokazuje wyłącznie <Suspense fallback> w AppRoutes, więc
 * Ctrl/Cmd-klik (nowa karta) ani link do bieżącej strony nie zostawia nakładki.
 */
function ScrollManager() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    // Lazy-ładowana trasa może jeszcze nie mieć elementu w DOM — próbujemy kilka razy.
    const attempt = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      } else if (tries++ < 20) {
        timer = setTimeout(attempt, 100);
      }
    };
    timer = setTimeout(attempt, 60);
    return () => clearTimeout(timer);
  }, [pathname, search, hash]);

  return null;
}

export default function App() {
  const basename = import.meta.env.BASE_URL.endsWith('/') && import.meta.env.BASE_URL !== '/'
    ? import.meta.env.BASE_URL.slice(0, -1)
    : import.meta.env.BASE_URL;

  return (
    <ThemeProvider>
      <BrowserRouter basename={basename}>
        <a href="#main" className="skip-link">Przejdź do treści</a>
        <GridShaderBackground />
        <ScrollManager />
        <main id="main" tabIndex={-1} className="relative z-10 outline-none">
          <AppRoutes />
        </main>
        <FloatingNav />
      </BrowserRouter>
    </ThemeProvider>
  );
}
