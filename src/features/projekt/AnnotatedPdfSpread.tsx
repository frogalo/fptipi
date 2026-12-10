import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TOOLTIP_META,
  type PdfAnnotatedSlice,
  type TooltipKind,
} from './data';

interface ConnectorGeom {
  id: string;
  kind: TooltipKind;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface AnnotatedPdfSpreadProps {
  slice: PdfAnnotatedSlice;
}

export default function AnnotatedPdfSpread({
  slice,
}: AnnotatedPdfSpreadProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const anchorRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const [activeId, setActiveId] = useState<string | null>(null);
  const [expandedDetailIds, setExpandedDetailIds] = useState<string[]>([]);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [lines, setLines] = useState<ConnectorGeom[]>([]);
  const [boardSize, setBoardSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const visibleTooltips = slice.tooltips;

  const measureLines = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const bRect = board.getBoundingClientRect();
    if (bRect.width === 0 || bRect.height === 0) return;

    const next: ConnectorGeom[] = [];
    visibleTooltips.forEach((tip) => {
      const pinEl = pinRefs.current[tip.id];
      const anchorEl = anchorRefs.current[tip.id];
      if (!pinEl || !anchorEl) return;

      const pRect = pinEl.getBoundingClientRect();
      const aRect = anchorEl.getBoundingClientRect();

      next.push({
        id: tip.id,
        kind: tip.kind,
        x1: pRect.left - bRect.left + pRect.width / 2,
        y1: pRect.top - bRect.top + pRect.height / 2,
        x2: aRect.left - bRect.left + aRect.width / 2,
        y2: aRect.top - bRect.top + aRect.height / 2,
      });
    });

    setBoardSize({ w: bRect.width, h: bRect.height });
    setLines(next);
  }, [visibleTooltips]);

  useLayoutEffect(() => {
    measureLines();
  }, [measureLines, expandedDetailIds]);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measureLines());
      ro.observe(board);
    }
    window.addEventListener('resize', measureLines);
    const timer = window.setTimeout(measureLines, 120);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measureLines);
      window.clearTimeout(timer);
    };
  }, [measureLines]);

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setZoomOpen(false);
        setActiveId(null);
      }
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, []);

  if (visibleTooltips.length === 0) {
    return null;
  }

  const toggleDetails = (id: string) => {
    setExpandedDetailIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handlePinClick = (id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
    const card = cardRefs.current[id];
    if (card && window.innerWidth < 1024) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <section
      id={slice.id}
      data-nav-label={slice.shortLabel}
      className="border border-line bg-panel rounded-2xl p-4 sm:p-6 mb-7 scroll-mt-6"
    >
      {/* Zwarta belka nagłówka sekcji */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-3 mb-4 border-b border-line">
        <span className="font-mono text-[13px] font-bold text-amber bg-amber/10 border border-amber/30 rounded-md px-2 py-0.5 whitespace-nowrap">
          {slice.pdfTag}
        </span>
        <h2 className="text-[20px] sm:text-[21px] font-semibold leading-snug m-0 text-txt">
          {slice.title}
        </h2>
        <span className="font-mono text-[13px] text-muted ml-auto whitespace-nowrap">
          PDF · {slice.pageLabel}
        </span>
        <p className="w-full text-[15px] text-muted m-0 mt-1 max-w-none">{slice.oneLiner}</p>
      </div>

      {/* Plansza: wycinek PDF po lewej + linie SVG + dymki po prawej */}
      <div
        ref={boardRef}
        className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] gap-5 lg:gap-12 items-start"
      >
        {/* Nakładka SVG z liniami łączącymi hotspoty z tooltipami (desktop) */}
        {boardSize.w > 0 && lines.length > 0 && (
          <svg
            aria-hidden="true"
            width={boardSize.w}
            height={boardSize.h}
            viewBox={`0 0 ${boardSize.w} ${boardSize.h}`}
            className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
          >
            {lines.map((line) => {
              const meta = TOOLTIP_META[line.kind];
              const isHighlighted = activeId === line.id;
              const isDimmed = activeId !== null && !isHighlighted;
              const dx = Math.max(36, Math.abs(line.x2 - line.x1) * 0.55);
              const d = `M ${line.x1.toFixed(1)} ${line.y1.toFixed(1)} C ${(line.x1 + dx).toFixed(1)} ${line.y1.toFixed(1)}, ${(line.x2 - dx).toFixed(1)} ${line.y2.toFixed(1)}, ${line.x2.toFixed(1)} ${line.y2.toFixed(1)}`;

              return (
                <g
                  key={line.id}
                  style={{
                    opacity: isDimmed ? 0.2 : isHighlighted ? 1 : 0.78,
                    transition: 'opacity 150ms ease',
                  }}
                >
                  {/* Delikatna podkładka dla kontrastu linii na tle wycinka PDF */}
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--color-panel)"
                    strokeWidth={isHighlighted ? 5.5 : 4}
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={meta.strokeVar}
                    strokeWidth={isHighlighted ? 2.8 : 1.9}
                    strokeDasharray={isHighlighted ? undefined : '5 4'}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={line.x2}
                    cy={line.y2}
                    r={isHighlighted ? 4.5 : 3.5}
                    fill={meta.strokeVar}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* LEWA KOLUMNA: oryginalny wycinek z PDF + piny kotwic */}
        <div className="relative rounded-xl border border-line bg-white shadow-[0_6px_24px_rgba(0,0,0,0.22)] overflow-hidden">
          <img
            src={slice.image}
            width={slice.width}
            height={slice.height}
            alt={slice.alt}
            loading="lazy"
            decoding="async"
            onLoad={measureLines}
            className="block w-full h-auto select-none"
          />

          {/* Przycisk powiększenia wycinka */}
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label={`Powiększ wycinek PDF: ${slice.title}`}
            className="absolute top-2 right-2 z-20 font-mono text-[12px] px-2.5 py-1 rounded-md bg-ink/85 text-txt border border-line hover:border-amber hover:text-amber transition-colors cursor-pointer backdrop-blur-sm"
          >
            Powiększ
          </button>

          {/* Numerowane piny na konkretnych fragmentach PDF */}
          {visibleTooltips.map((tip, idx) => {
            const meta = TOOLTIP_META[tip.kind];
            const isHighlighted = activeId === tip.id;
            return (
              <button
                key={tip.id}
                ref={(el) => {
                  pinRefs.current[tip.id] = el;
                }}
                type="button"
                onClick={() => handlePinClick(tip.id)}
                onMouseEnter={() => setActiveId(tip.id)}
                onMouseLeave={() => setActiveId((prev) => (prev === tip.id ? null : prev))}
                onFocus={() => setActiveId(tip.id)}
                onBlur={() => setActiveId((prev) => (prev === tip.id ? null : prev))}
                aria-label={`Punkt ${idx + 1}: ${tip.title}`}
                aria-pressed={isHighlighted}
                style={{
                  left: `${tip.xPct}%`,
                  top: `${tip.yPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute z-20 w-7 h-7 rounded-full border-2 font-mono text-[13px] font-bold flex items-center justify-center shadow-md cursor-pointer transition-transform ${
                  meta.pinClass
                } ${isHighlighted ? 'scale-125 ring-4 ring-amber/40' : 'hover:scale-110'}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* PRAWA KOLUMNA: zwięzłe karty tooltipów połączone liniami */}
        <div className="flex flex-col gap-3.5 lg:py-1">
          {visibleTooltips.map((tip, idx) => {
            const meta = TOOLTIP_META[tip.kind];
            const isHighlighted = activeId === tip.id;
            const isExpanded = expandedDetailIds.includes(tip.id);

            return (
              <article
                key={tip.id}
                ref={(el) => {
                  cardRefs.current[tip.id] = el;
                }}
                onMouseEnter={() => setActiveId(tip.id)}
                onMouseLeave={() => setActiveId((prev) => (prev === tip.id ? null : prev))}
                onClick={() => setActiveId((prev) => (prev === tip.id ? null : tip.id))}
                className={`relative rounded-xl bg-ink2 border px-4 py-3 transition-all cursor-pointer ${
                  meta.cardBorderClass
                } ${isHighlighted ? 'ring-2 ring-amber/50 bg-panel2' : ''}`}
              >
                {/* Gniazdo wejścia linii SVG po lewej krawędzi karty (desktop) */}
                <span
                  ref={(el) => {
                    anchorRefs.current[tip.id] = el;
                  }}
                  aria-hidden="true"
                  className="hidden lg:block absolute -left-1.5 top-5 w-3 h-3 rounded-full bg-panel border border-line"
                />

                <div className="flex items-start gap-2.5">
                  <span
                    className={`inline-flex items-center justify-center w-5 h-5 mt-0.5 rounded-full font-mono text-[12px] font-bold shrink-0 ${meta.pinClass}`}
                  >
                    {idx + 1}
                  </span>
                  <h3 className="text-[17px] font-semibold text-txt m-0 leading-snug">
                    {tip.title}
                  </h3>
                </div>

                <p className="text-[15px] text-muted-more leading-relaxed mt-1.5 mb-0 max-w-none">
                  {tip.summary}
                </p>

                {tip.details && tip.details.length > 0 && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDetails(tip.id);
                      }}
                      aria-expanded={isExpanded}
                      className="font-mono text-[13px] text-amber hover:underline underline-offset-4 bg-transparent border-none p-0 cursor-pointer"
                    >
                      {isExpanded ? 'Zwiń szczegóły ▴' : `Rozwiń szczegóły (${tip.details.length}) ▾`}
                    </button>

                    {isExpanded && (
                      <ul className="mt-2 mb-0 ml-4 list-disc space-y-1 text-[14px] text-txt/95">
                        {tip.details.map((item, dIdx) => (
                          <li key={dIdx} className="leading-snug max-w-none">
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {tip.relatedLink && (
                  <div className="mt-2 pt-1.5 border-t border-line/60">
                    <Link
                      to={tip.relatedLink.to}
                      onClick={(e) => e.stopPropagation()}
                      className="font-mono text-[13px] text-amber no-underline hover:underline underline-offset-4"
                    >
                      {tip.relatedLink.label} &rarr;
                    </Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Podgląd powiększonego wycinka PDF */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Powiększony fragment PDF: ${slice.title}`}
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-100 bg-ink/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] overflow-auto rounded-2xl border border-line bg-panel p-3 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 pb-2 mb-2 border-b border-line">
              <span className="font-mono text-[13px] text-muted">
                {slice.pdfTag} · {slice.pageLabel} — {slice.title}
              </span>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="font-mono text-[13px] px-2.5 py-1 rounded-md border border-line bg-ink2 text-txt hover:border-amber hover:text-amber cursor-pointer"
              >
                Zamknij (Esc)
              </button>
            </div>
            <img
              src={slice.image}
              width={slice.width}
              height={slice.height}
              alt={slice.alt}
              className="block w-full h-auto rounded-lg bg-white"
            />
          </div>
        </div>
      )}
    </section>
  );
}
