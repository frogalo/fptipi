import React, { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePageSections, useActiveSection } from '@/hooks/usePageSections';

// Wyszukiwarka (wraz z ~280 kB indeksem) ładuje się dopiero przy pierwszym otwarciu
const SearchOverlay = lazy(() => import('./SearchOverlay'));

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const SunIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
);

import { useTheme } from '@/context/ThemeContext';

const MENU_GROUPS: { title: string; links: { to: string; label: string }[] }[] = [
  {
    title: 'Nauka',
    links: [
      { to: '/nauka', label: 'Fiszki i test ABCD' },
      { to: '/teoria/sciaga', label: 'Ściąga (28 pytań)' },
      { to: '/egzaminy', label: 'Arkusze egzaminacyjne' },
      { to: '/forum', label: 'Forum i wskazówki' },
    ],
  },
  {
    title: 'Teoria · 28 pytań',
    links: [
      { to: '/teoria/fala-propagacja', label: '1–6 · Fale EM i propagacja' },
      { to: '/teoria/swiatlowody', label: '7–12 · Światłowody' },
      { to: '/teoria/modulacja', label: '13–15 · Modulacja i WDM' },
      { to: '/teoria/polprzewodniki', label: '16–20 · Półprzewodniki' },
      { to: '/teoria/pamieci-nosniki', label: '21–28 · Pamięci i nośniki' },
    ],
  },
  {
    title: 'Zadania obliczeniowe',
    links: [
      { to: '/zadania/1', label: 'Rozdz. 3 · Fale i propagacja' },
      { to: '/zadania/2', label: 'Rozdz. 4 · Światłowody' },
      { to: '/zadania/3', label: 'Rozdz. 5 · Modulacja' },
    ],
  },
  {
    title: 'Symulacje',
    links: [{ to: '/wizualizacje/fale_em', label: 'Modele i aplety' }],
  },
];

export default function FloatingNav() {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const sections = usePageSections();
  const sectionIds = useMemo(() => sections.map((s) => s.id), [sections]);
  const activeSectionId = useActiveSection(sectionIds);
  const [isSectionsCollapsed, setIsSectionsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('floating_sections_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSectionsCollapsed = () => {
    setIsSectionsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('floating_sections_collapsed', String(next));
      } catch {
        /* storage unavailable (private mode) – keep in-memory state only */
      }
      return next;
    });
  };

  // Esc closes the menu; "/" or Ctrl/⌘+K opens search (unless typing in a field)
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        return;
      }
      const target = event.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((event.key === '/' && !typing) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault();
        setIsOpen(false);
        setIsSearchOpen(true);
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      <div ref={navRef} className="floating-nav">
        <div className="floating-nav-controls flex gap-0.5">
          <Link
            to="/"
            className="floating-nav-toggle flex items-center justify-center"
            aria-label="Spis treści"
            title="Spis treści"
          >
            <HomeIcon />
          </Link>

          <button
            className="floating-nav-toggle flex items-center justify-center"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Szukaj (/)"
            title="Wyszukiwarka (/ lub Ctrl+K)"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          <button
            className="floating-nav-toggle flex items-center justify-center"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Włącz tryb ciemny' : 'Włącz tryb jasny'}
            title={theme === 'light' ? 'Przełącz na tryb ciemny' : 'Przełącz na tryb jasny'}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>

          <button
            className={`floating-nav-toggle ${isOpen ? 'active' : ''}`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menu"
            aria-expanded={isOpen}
            title="Skróty nawigacji"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>

        {sections.length > 0 && (
          <div className="hidden md:flex flex-col items-end gap-1.5 w-full pointer-events-auto">
            <button
              type="button"
              onClick={toggleSectionsCollapsed}
              className={`group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-line/80 bg-panel/95 hover:bg-ink2 hover:border-amber/50 text-txt text-[14px] font-mono shadow-md backdrop-blur-md transition-all cursor-pointer select-none ${
                isSectionsCollapsed ? 'w-auto' : 'w-full'
              }`}
              title={isSectionsCollapsed ? 'Rozwiń spis sekcji' : 'Zwiń spis sekcji'}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-muted group-hover:text-txt">
                  Sekcje ({sections.length})
                </span>
              </div>
              <span className="text-amber font-mono text-[14px] font-bold">
                {isSectionsCollapsed ? 'Pokaż ▾' : 'Zwiń ▴'}
              </span>
            </button>

            {!isSectionsCollapsed && (
              <nav className="floating-nav-sections animate-fadeIn" aria-label="Sekcje na tej stronie">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className={`floating-nav-section-link${activeSectionId === section.id ? ' active' : ''}`}
                    title={section.fullLabel}
                  >
                    {section.label}
                  </a>
                ))}
              </nav>
            )}
          </div>
        )}

        <nav className={`floating-nav-menu ${isOpen ? 'open' : ''}`} aria-label="Skróty nawigacji" aria-hidden={!isOpen}>
          {MENU_GROUPS.map((group) => (
            <React.Fragment key={group.title}>
              <div className="floating-nav-group">{group.title}</div>
              {group.links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  tabIndex={isOpen ? 0 : -1}
                  className={`floating-nav-link${pathname === link.to ? ' current' : ''}`}
                  aria-current={pathname === link.to ? 'page' : undefined}
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay onClose={() => setIsSearchOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
