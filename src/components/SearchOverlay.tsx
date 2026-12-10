import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import searchData from '@/lib/searchIndex.json';
import { typesetMathJax } from '@/utils/mathjax';

interface SearchItem {
  type: string;
  title?: string;
  subtitle?: string;
  description?: string;
  number?: string;
  source?: string;
  content?: string;
  symbol?: string;
  route: string;
  anchor: string;
  pageTitle?: string;
  category?: string;
}

interface SearchOverlayProps {
  onClose: () => void;
}

/**
 * Lowercase and strip Polish diacritics one character at a time, so the folded
 * string keeps the original length and indices map back for highlighting.
 * "Światłowód" → "swiatlowod".
 */
function fold(str: string) {
  let out = '';
  for (const ch of str.toLowerCase()) {
    out += ch === 'ł' ? 'l' : ch.normalize('NFD').replace(/\p{M}/gu, '').charAt(0) || ch;
  }
  return out;
}

/** Indeks ze wstępnie „złożonymi” polami — liczony raz, nie przy każdym naciśnięciu klawisza. */
let foldedIndex: { item: SearchItem; symbol: string; description: string; title: string; number: string; content: string }[] | null = null;
function getFoldedIndex() {
  if (!foldedIndex) {
    foldedIndex = (searchData as SearchItem[]).map((item) => ({
      item,
      symbol: fold(item.symbol || ''),
      description: fold(item.description || ''),
      title: fold(item.title || ''),
      number: fold(item.number || ''),
      content: fold(item.content || ''),
    }));
  }
  return foldedIndex;
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function SearchOverlay({ onClose }: SearchOverlayProps) {
  const [rawQuery, setRawQuery] = useState('');
  const [query, setQuery] = useState('');
  // Krótki debounce: wyniki liczymy, gdy użytkownik przestanie pisać
  useEffect(() => {
    const t = window.setTimeout(() => setQuery(rawQuery), 80);
    return () => window.clearTimeout(t);
  }, [rawQuery]);
  const [results, setResults] = useState<SearchItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Focus input on open; restore focus to the trigger on close
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    // Prevent background scrolling
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      previouslyFocused?.focus?.();
    };
  }, []);

  // Search logic
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSelectedIndex(0);
      return;
    }

    const trimmedQuery = fold(query.trim());
    const searchResults: { item: SearchItem; score: number }[] = [];

    getFoldedIndex().forEach(({ item, symbol: symbolText, description: descText, title: titleText, number: numText, content: contentText }) => {
      let score = 0;
      const type = item.type;

      // Match rules & scoring
      if (type === 'symbol') {
        if (symbolText === trimmedQuery) score += 100;
        else if (symbolText.includes(trimmedQuery)) score += 50;
        else if (descText.includes(trimmedQuery)) score += 20;
      } else {
        if (titleText.includes(trimmedQuery)) {
          score += 40;
          if (titleText.startsWith(trimmedQuery)) score += 20;
        }
        if (numText === trimmedQuery) {
          score += 50;
        }
        if (contentText.includes(trimmedQuery)) {
          score += 10;
        }
      }

      if (score > 0) {
        searchResults.push({ item, score });
      }
    });

    // Sort by score descending
    searchResults.sort((a, b) => b.score - a.score);

    setResults(searchResults.map((r) => r.item).slice(0, 8)); // Limit to top 8 results
    setSelectedIndex(0);
  }, [query]);

  // Navigate to result
  const handleItemSelect = (item: SearchItem) => {
    onClose();
    const targetPath = item.anchor ? `${item.route}#${item.anchor}` : item.route;
    navigate(targetPath);
    
    // Force scroll if on the same page
    const currentPath = window.location.pathname + window.location.search;
    if (currentPath === item.route && item.anchor) {
      const element = document.getElementById(item.anchor);
      if (element) {
        element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Tab') {
        // Keep focus inside the dialog (input ⇄ close button)
        e.preventDefault();
        (document.activeElement === inputRef.current ? closeRef.current : inputRef.current)?.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter') {
        if (results.length > 0 && selectedIndex < results.length) {
          handleItemSelect(results[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [results, selectedIndex]);

  // Auto scroll focused item into view
  useEffect(() => {
    if (resultsContainerRef.current) {
      const activeEl = resultsContainerRef.current.querySelector('.search-active-item');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Typeset MathJax when results update
  useEffect(() => {
    if (resultsContainerRef.current) {
      typesetMathJax(resultsContainerRef.current);
    }
  }, [results]);

  // Highlights matched text (diacritic-insensitive: "zlacze" marks "złącze")
  const highlightText = (text: string, highlight: string) => {
    const needle = fold(highlight.trim());
    if (!needle) return <span>{text}</span>;
    const hay = fold(text);
    const parts: React.ReactNode[] = [];
    let from = 0;
    let idx = hay.indexOf(needle, from);
    while (idx !== -1) {
      if (idx > from) parts.push(text.slice(from, idx));
      parts.push(
        <mark key={idx} className="search-result-highlight">
          {text.slice(idx, idx + needle.length)}
        </mark>
      );
      from = idx + needle.length;
      idx = hay.indexOf(needle, from);
    }
    parts.push(text.slice(from));
    return <span>{parts}</span>;
  };

  // Extracts snippet containing keyword
  const getSnippet = (content: string, keyword: string) => {
    if (!content) return '';
    const idx = fold(content).indexOf(fold(keyword.trim()));
    if (idx === -1) {
      return content.slice(0, 100) + (content.length > 100 ? '…' : '');
    }
    const start = Math.max(0, idx - 45);
    const end = Math.min(content.length, idx + keyword.length + 55);
    let snippet = content.slice(start, end);
    if (start > 0) snippet = '…' + snippet;
    if (end < content.length) snippet = snippet + '…';
    return snippet;
  };

  return (
    <div className="search-overlay-backdrop" onClick={onClose} id="search-overlay">
      <div
        className="search-container-box"
        role="dialog"
        aria-modal="true"
        aria-label="Wyszukiwarka"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Search input */}
        <div className="flex items-center gap-3 px-4.5 py-3.5 border-b border-line bg-ink2/50 focus-within:shadow-[inset_0_-2px_0_var(--color-amber)] transition-shadow">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" className="text-muted shrink-0">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-label="Szukaj wzorów, haseł, pytań lub symboli"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results.length > 0 ? `search-result-${selectedIndex}` : undefined}
            autoComplete="off"
            className="w-full bg-transparent border-none text-txt text-[18px] placeholder:text-muted outline-none font-sans"
            placeholder="Szukaj wzoru, hasła, pytania…"
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
          />
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Zamknij wyszukiwarkę (Esc)"
            className="text-muted hover:text-txt transition-colors cursor-pointer border border-line bg-ink2 hover:bg-line min-h-9 px-3 rounded-md text-[14px] font-mono shrink-0"
          >
            ESC
          </button>
        </div>

        {/* Results area */}
        <div 
          ref={resultsContainerRef}
          id="search-results"
          role="listbox"
          aria-label="Wyniki wyszukiwania"
          className="overflow-y-auto flex-1 p-2 flex flex-col gap-1 max-h-[50dvh] min-h-[120px] scrollbar-thin scrollbar-thumb-line"
        >
          {query.trim() === '' ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted">
              <svg viewBox="0 0 24 24" width="38" height="38" stroke="currentColor" strokeWidth="1.5" fill="none" className="mb-2 text-line">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <div className="text-[16px] font-mono">Wpisz frazę do wyszukania</div>
              <div className="text-[15px] mt-1 text-muted-more max-w-[300px]">Przeszukiwane są tytuły pytań, wzory, słowniczki, symbole i treści zadań.</div>
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-muted">
              <svg viewBox="0 0 24 24" width="38" height="38" stroke="currentColor" strokeWidth="1.5" fill="none" className="mb-2 text-line">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <div className="text-[16px] font-mono text-txt">Brak wyników dla „{query.trim()}”</div>
              <div className="text-[15px] mt-1 text-muted-more">Spróbuj krótszego hasła albo samego symbolu.</div>
            </div>
          ) : (
            results.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={index}
                  id={`search-result-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  className={`search-result-item ${isSelected ? 'search-active-item bg-line/60 border-amber/40' : ''}`}
                  onClick={() => handleItemSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      {/* Badge / Type */}
                      <div className="flex items-center gap-2">
                        {item.type === 'symbol' ? (
                          <span className="search-result-badge bg-green text-on-accent">Symbol</span>
                        ) : item.type === 'question' ? (
                          <span className="search-result-badge bg-amber text-on-accent">Pytanie {item.number}</span>
                        ) : item.type === 'book_addition' ? (
                          <span className="search-result-badge bg-blue/30 border border-blue/40 text-blue font-mono">Podręcznik</span>
                        ) : item.type === 'section' ? (
                          <span className="search-result-badge bg-violet/15 border border-violet/40 text-violet font-mono">Zadanie {item.number}</span>
                        ) : item.type === 'exam_task' ? (
                          <span className="search-result-badge bg-amber/30 border border-amber/40 text-amber font-mono">Egzamin</span>
                        ) : (
                          <span className="search-result-badge bg-line text-muted">Strona</span>
                        )}
                        <span className="text-[14px] font-mono text-muted truncate">
                          {item.pageTitle || 'Fizyka'}
                        </span>
                      </div>

                      {/* Title / Symbol */}
                      <div className="search-result-title mt-1">
                        {item.type === 'symbol' ? (
                          <span className="text-green font-bold text-[18px]">{`\\(${item.symbol || ''}\\)`}</span>
                        ) : (
                          highlightText(item.title || '', query)
                        )}
                      </div>

                      {/* Content Snippet / Description */}
                      <div className="search-result-snippet mt-0.5">
                        {item.type === 'symbol'
                          ? highlightText(item.description || '', query)
                          : highlightText(getSnippet(item.content || '', query), query)}
                      </div>
                    </div>

                    {/* Navigation target context arrow */}
                    <div className="text-muted shrink-0 self-center">
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="sr-only" aria-live="polite">
          {query.trim() ? `${results.length} wyników` : ''}
        </div>

        {/* Footer shortcuts */}
        <div className="hidden sm:flex px-4.5 py-2.5 bg-ink2/30 border-t border-line text-[14px] text-muted items-center justify-between font-mono">
          <div className="flex gap-4">
            <span><kbd className="bg-ink2 px-1 rounded border border-line">↑↓</kbd> Nawigacja</span>
            <span><kbd className="bg-ink2 px-1 rounded border border-line">Enter</kbd> Wybór</span>
          </div>
          <div>
            <span>Szukaj na FPTiTI</span>
          </div>
        </div>
      </div>
    </div>
  );
}
