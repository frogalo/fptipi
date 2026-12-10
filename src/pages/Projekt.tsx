import React, { useEffect, useRef, useState } from 'react';
import Footer from '@/components/Footer';
import { PDF_SLICES } from '@/features/projekt/data';
import { PDF15_GRADING_REMARKS, PDF15_SLICES } from '@/features/projekt/comparisonData';
import AnnotatedPdfSpread from '@/features/projekt/AnnotatedPdfSpread';
import ProjectBudgetCalculator from '@/features/projekt/ProjectBudgetCalculator';
import ProjectChecklist from '@/features/projekt/ProjectChecklist';
import sampleProject20Pdf from '@/assets/projekt/projekt_wzorcowy_20_20.pdf';
import sampleProject15Pdf from '@/assets/projekt/projekt_15_20.pdf';
import guidelinesPdf from '@/assets/projekt/wytyczne_projekt.pdf';

type ProjectViewTab = 'p20' | 'p15';

const VIEW_TABS: { id: ProjectViewTab; label: string; badge: string }[] = [
  { id: 'p20', label: 'Projekt 20/20 pkt', badge: '11 wycinków' },
  { id: 'p15', label: 'Projekt 15/20 pkt', badge: '6 uwag prowadzącej' },
];

export default function Projekt() {
  const [viewTab, setViewTab] = useState<ProjectViewTab>('p20');
  const [filesOpen, setFilesOpen] = useState(false);
  const filesMenuRef = useRef<HTMLDivElement>(null);

  const activeSlices = viewTab === 'p20' ? PDF_SLICES : PDF15_SLICES;

  useEffect(() => {
    if (!filesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilesOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (filesMenuRef.current && !filesMenuRef.current.contains(e.target as Node)) {
        setFilesOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [filesOpen]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = VIEW_TABS.findIndex((t) => t.id === viewTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setViewTab(VIEW_TABS[(idx + 1) % VIEW_TABS.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setViewTab(VIEW_TABS[(idx - 1 + VIEW_TABS.length) % VIEW_TABS.length].id);
    }
  };

  return (
    <div className="max-w-[1080px] navdesk:max-w-[1320px] navdesk:pr-[276px] mx-auto px-4 pt-6 pb-20 text-txt">
      {/* NAGŁÓWEK */}
      <header className="page-header mb-5">
        <h1 className="page-title">Pomoc przy projekcie — analiza prac i materiały</h1>
        <p className="page-lede">
          Zestawienie projektu ocenionego na 20/20 pkt oraz projektu na 15/20 pkt (wraz z uwagami prowadzącej),
          oficjalnych wytycznych oraz generatora arkusza obliczeń .xlsx.
        </p>
      </header>

      {/* PRZEŁĄCZNIK WIDOKU + SCHOWANE PLIKI DO POBRANIA */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div
          role="tablist"
          aria-label="Wybór analizowanego projektu"
          onKeyDown={handleTabKeyDown}
          className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-panel p-1"
        >
          {VIEW_TABS.map((tab) => {
            const isSelected = viewTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setViewTab(tab.id)}
                className={`inline-flex items-center gap-2 font-mono text-[13px] sm:text-[14px] px-3.5 py-2 rounded-lg border-none cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-amber text-on-accent font-bold'
                    : 'bg-transparent text-txt hover:bg-ink2 hover:text-amber'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-on-accent/15 text-on-accent' : 'bg-ink2 text-muted'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Kompaktowe, rozwijane menu z plikami do pobrania */}
        <div ref={filesMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setFilesOpen((prev) => !prev)}
            aria-expanded={filesOpen}
            aria-controls="project-downloads-menu"
            className={`inline-flex items-center gap-2 font-mono text-[13px] px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
              filesOpen
                ? 'border-amber bg-amber/15 text-amber'
                : 'border-line bg-panel text-txt hover:border-amber/60 hover:text-amber'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Pliki do pobrania</span>
            <span aria-hidden="true" className="text-[11px] opacity-80">
              {filesOpen ? '▴' : '▾'}
            </span>
          </button>

          {filesOpen && (
            <div
              id="project-downloads-menu"
              className="absolute right-0 mt-2 w-[min(360px,calc(100vw-2rem))] rounded-xl border border-line bg-panel shadow-2xl p-2 z-30 flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-ink2/70">
                <div className="min-w-0">
                  <div className="text-[14px] text-txt leading-snug">Projekt wzorcowy (14 str.)</div>
                  <span className="font-mono text-[11px] text-green">20/20 pkt · PDF</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={sampleProject20Pdf}
                    download="FPTiTI_projekt_20_20.pdf"
                    className="font-mono text-[12px] px-2.5 py-1 rounded-md bg-amber text-on-accent no-underline hover:opacity-90"
                  >
                    Pobierz
                  </a>
                  <a
                    href={sampleProject20Pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Otwórz projekt 20/20 w nowej karcie"
                    className="font-mono text-[12px] px-2 py-1 rounded-md border border-line bg-ink2 text-txt no-underline hover:border-amber hover:text-amber"
                  >
                    ↗
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-ink2/70">
                <div className="min-w-0">
                  <div className="text-[14px] text-txt leading-snug">Projekt z uwagami (24 str.)</div>
                  <span className="font-mono text-[11px] text-amber">15/20 pkt · PDF</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={sampleProject15Pdf}
                    download="FPTiTI_projekt_15_20.pdf"
                    className="font-mono text-[12px] px-2.5 py-1 rounded-md border border-amber/50 bg-amber/15 text-amber no-underline hover:bg-amber/25"
                  >
                    Pobierz
                  </a>
                  <a
                    href={sampleProject15Pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Otwórz projekt 15/20 w nowej karcie"
                    className="font-mono text-[12px] px-2 py-1 rounded-md border border-line bg-ink2 text-txt no-underline hover:border-amber hover:text-amber"
                  >
                    ↗
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-ink2/70">
                <div className="min-w-0">
                  <div className="text-[14px] text-txt leading-snug">Wytyczne prowadzącej</div>
                  <span className="font-mono text-[11px] text-blue">Instrukcja · PDF</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={guidelinesPdf}
                    download="FPTiTI_wytyczne_projekt.pdf"
                    className="font-mono text-[12px] px-2.5 py-1 rounded-md border border-line bg-ink2 text-txt no-underline hover:border-amber hover:text-amber"
                  >
                    Pobierz
                  </a>
                  <a
                    href={guidelinesPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Otwórz wytyczne w nowej karcie"
                    className="font-mono text-[12px] px-2 py-1 rounded-md border border-line bg-ink2 text-txt no-underline hover:border-amber hover:text-amber"
                  >
                    ↗
                  </a>
                </div>
              </div>

              <div className="border-t border-line/70 my-0.5" />

              <a
                href="#p12"
                onClick={() => setFilesOpen(false)}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-ink2/70 no-underline text-txt hover:text-amber transition-colors"
              >
                <div>
                  <div className="text-[14px] leading-snug">Generator arkusza obliczeń (.xlsx)</div>
                  <span className="font-mono text-[11px] text-muted">Przejdź do kalkulatora na dole</span>
                </div>
                <span aria-hidden="true" className="font-mono text-[13px] text-amber">↓</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* SPIS TREŚCI (MOBILNY / TABLET) */}
      <nav className="toc-chips navdesk:hidden my-4 mb-5" aria-label="Spis sekcji projektu">
        {activeSlices.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="font-mono text-[13px] text-txt no-underline border border-line bg-panel px-3 py-1.5 rounded-full hover:border-amber hover:text-amber transition-colors"
          >
            {s.shortLabel}
          </a>
        ))}
        <a
          href="#p12"
          className="font-mono text-[13px] text-txt no-underline border border-line bg-panel px-3 py-1.5 rounded-full hover:border-amber hover:text-amber transition-colors"
        >
          Arkusz .xlsx
        </a>
        <a
          href="#p13"
          className="font-mono text-[13px] text-txt no-underline border border-line bg-panel px-3 py-1.5 rounded-full hover:border-amber hover:text-amber transition-colors"
        >
          Checklista
        </a>
      </nav>

      {/* PANEL 1: PROJEKT 20/20 PKT */}
      {viewTab === 'p20' && (
        <div role="tabpanel" aria-label="Projekt 20/20 pkt">
          {PDF_SLICES.map((slice) => (
            <AnnotatedPdfSpread key={slice.id} slice={slice} />
          ))}
        </div>
      )}

      {/* PANEL 2: PROJEKT 15/20 PKT Z UWAGAMI PROWADZĄCEJ */}
      {viewTab === 'p15' && (
        <div role="tabpanel" aria-label="Projekt 15/20 pkt">
          <div className="rounded-2xl border border-red/35 bg-panel p-4 sm:p-5 mb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 mb-3 border-b border-line">
              <h2 className="text-[19px] font-semibold text-txt m-0">
                Uwagi prowadzącej do projektu na 15/20 pkt
              </h2>
              <span className="font-mono text-[12px] text-muted">
                Kliknij uwagę, aby przejść do odpowiedniego fragmentu PDF
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {PDF15_GRADING_REMARKS.map((r) => (
                <a
                  key={r.quote}
                  href={`#${r.targetSliceId}`}
                  className="group rounded-xl border border-line bg-ink2/70 px-3.5 py-2.5 no-underline hover:border-red/60 transition-colors"
                >
                  <div className="font-mono text-[13px] font-bold text-red group-hover:underline underline-offset-4">
                    „{r.quote}”
                  </div>
                  <div className="text-[14px] text-muted-more mt-0.5 leading-snug">
                    {r.shortNote}
                  </div>
                </a>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3.5 pt-3 border-t border-line/70 font-mono text-[12px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-green inline-block" aria-hidden="true" />
                Wykonane dobrze
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red inline-block" aria-hidden="true" />
                Uwagi prowadzącej i błędy
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber inline-block" aria-hidden="true" />
                Do uzupełnienia
              </span>
            </div>
          </div>

          {PDF15_SLICES.map((slice) => (
            <AnnotatedPdfSpread key={slice.id} slice={slice} />
          ))}
        </div>
      )}

      {/* KALKULATOR KONTROLNY + GENERATOR .XLSX */}
      <section
        id="p12"
        data-nav-label="Kalkulator i arkusz .xlsx"
        className="mb-7 scroll-mt-6"
      >
        <ProjectBudgetCalculator />
      </section>

      {/* CHECKLISTA PRZED ODDANIEM */}
      <section
        id="p13"
        data-nav-label="Checklista oddania"
        className="mb-8 scroll-mt-6"
      >
        <ProjectChecklist />
      </section>

      <Footer>
        Pomoc przy projekcie FPTiTI · porównanie projektów (20/20 i 15/20 pkt), wytyczne oraz generator arkusza .xlsx
      </Footer>
    </div>
  );
}
