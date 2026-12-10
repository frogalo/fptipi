import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Radio } from 'react-next-loader';
import { useSearchParams } from 'react-router-dom';
import Footer from '../components/Footer';
import { examLogger } from '@/lib/logger';
import LazyImage from '@/components/LazyImage';
import ExamSelector from '@/features/egzaminy/ExamSelector';
import ExamEmptyState from '@/features/egzaminy/ExamEmptyState';
import TaskCard, { Task } from '@/features/egzaminy/TaskCard';
import { typesetMathJax } from '@/utils/mathjax';

const examModules = import.meta.glob('@/data/exams/*.json');
const assetModules = import.meta.glob('/src/assets/*.{webp,png,jpg,jpeg}', { eager: true, import: 'default' }) as Record<string, string>;

// Map filename to year, term, group
// e.g. /src/data/exams/2026_L1_B.json -> { year: 2026, term: 'L1', group: 'B' }
const availableExams = Object.keys(examModules).map((path) => {
  const match = path.match(/\/(\d+)_([A-Za-z0-9]+)_([A-Za-z0-9]+)\.json$/);
  if (match) {
    return {
      year: parseInt(match[1]),
      term: match[2],
      group: match[3],
      path,
      load: examModules[path] as () => Promise<any>
    };
  }
  return null;
}).filter(Boolean) as { year: number, term: string, group: string, path: string, load: () => Promise<any> }[];

const termNameMap: Record<string, string> = {
  'Z1': 'Zimowej (sesja 1)',
  'Z2': 'Zimowej (sesja 2)',
  'L1': 'Letniej (sesja 1)',
  'L2': 'Letniej (sesja 2)',
  'Wrzesien': 'Wrześniowej'
};

const terms = [
  { id: 'Z1', name: 'Zima 1' },
  { id: 'Z2', name: 'Zima 2' },
  { id: 'L1', name: 'Lato 1' },
  { id: 'L2', name: 'Lato 2' },
  { id: 'Wrzesien', name: 'Wrzesień' }
];

export default function Egzaminy() {
  const [searchParams, setSearchParams] = useSearchParams();
  const yearParam = searchParams.get('year');
  const termParam = searchParams.get('term');
  const groupParam = searchParams.get('group');

  const rootRef = useRef<HTMLDivElement>(null);
  const [mathJaxLoading, setMathJaxLoading] = useState(false);
  const [groupData, setGroupData] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [allSolutionsVisible, setAllSolutionsVisible] = useState<boolean>(true);
  const [taskVisibilityOverrides, setTaskVisibilityOverrides] = useState<Record<string | number, boolean>>({});


  const toggleAllSolutions = () => {
    const next = !allSolutionsVisible;
    setAllSolutionsVisible(next);
    setTaskVisibilityOverrides({});
    if (next) {
      setTimeout(() => {
        typesetMathJax(rootRef.current);
      }, 50);
    }
  };

  const years = useMemo(() => Array.from(new Set(availableExams.map(e => e.year))).sort(), []);
  
  const isYearAvailable = (year: number) => availableExams.some(e => e.year === year);
  const isTermAvailable = (year: number, termId: string) => availableExams.some(e => e.year === year && e.term === termId);
  const isGroupAvailable = (year: number, termId: string, groupName: string) => availableExams.some(e => e.year === year && e.term === termId && e.group === groupName);

  const getYearExams = (year: number) => {
    const termOrder = ['Z1', 'Z2', 'L1', 'L2', 'Wrzesien'];
    return availableExams
      .filter(e => e.year === year)
      .sort((a, b) => {
        const indexA = termOrder.indexOf(a.term);
        const indexB = termOrder.indexOf(b.term);
        const termDiff = indexA - indexB;
        if (termDiff !== 0) return termDiff;
        return a.group.localeCompare(b.group);
      });
  };

  const getTermExams = (year: number, termId: string) => {
    return availableExams
      .filter(e => e.year === year && e.term === termId)
      .sort((a, b) => a.group.localeCompare(b.group));
  };

  const selectedYear = yearParam ? parseInt(yearParam) : 2026;

  const availableTermsForSelectedYear = useMemo(() => {
    return terms.filter(t => isTermAvailable(selectedYear, t.id)).map(t => t.id);
  }, [selectedYear]);

  const selectedTerm = termParam && availableTermsForSelectedYear.includes(termParam)
    ? termParam
    : (availableTermsForSelectedYear[0] || 'L1');

  const groups = useMemo(() => {
    return Array.from(new Set(availableExams.filter(e => e.year === selectedYear && e.term === selectedTerm).map(e => e.group))).sort();
  }, [selectedYear, selectedTerm]);

  const selectedGroup = groupParam && groups.includes(groupParam) ? groupParam : (groups[0] || 'B');

  useEffect(() => {
    setTaskVisibilityOverrides({});
  }, [selectedYear, selectedTerm, selectedGroup]);

  const updateParams = (y: number, t: string, g: string) => {
    let targetTerm = t;
    if (!isTermAvailable(y, targetTerm)) {
      const firstAvailableTerm = terms.find(term => isTermAvailable(y, term.id));
      if (firstAvailableTerm) {
        targetTerm = firstAvailableTerm.id;
      }
    }

    let targetGroup = g;
    const availableGroupsForTarget = Array.from(
      new Set(availableExams.filter(e => e.year === y && e.term === targetTerm).map(e => e.group))
    ).sort();
    
    if (!availableGroupsForTarget.includes(targetGroup)) {
      if (availableGroupsForTarget.length > 0) {
        targetGroup = availableGroupsForTarget[0];
      }
    }

    setSearchParams({ year: y.toString(), term: targetTerm, group: targetGroup });
  };

  useEffect(() => {
    const loadExam = async () => {
      const examMeta = availableExams.find(e => e.year === selectedYear && e.term === selectedTerm && e.group === selectedGroup);
      if (examMeta) {
        setLoadingData(true);
        try {
          const mod = await examMeta.load();
          setGroupData(mod.default || mod);
        } catch (err) {
          examLogger.error('Failed to load exam data', {
            year: selectedYear,
            term: selectedTerm,
            group: selectedGroup,
            err,
          });
          setGroupData(null);
        }
        setLoadingData(false);
      } else {
        setGroupData(null);
      }
    };
    loadExam();
  }, [selectedYear, selectedTerm, selectedGroup]);

  useEffect(() => {
    if (loadingData || !groupData) {
      setMathJaxLoading(false);
      return;
    }
    let cancelled = false;
    typesetMathJax(rootRef.current).then(() => {
      if (cancelled) return;
      setMathJaxLoading(false);
      const hash = window.location.hash;
      if (hash) {
        const id = hash.replace('#', '');
        const element = document.getElementById(id);
        if (element) {
          setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 50);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [groupData, loadingData]);

  if (mathJaxLoading || loadingData) {
    return (
      <div role="status" aria-live="polite" className="fixed inset-0 flex items-center justify-center bg-ink z-50">
        <Radio
          size="lg"
          color="var(--color-amber)"
          speed={0.4}
          role="presentation"
          aria-live="off"
          aria-busy={false}
          aria-hidden="true"
          aria-label="Ładowanie arkusza egzaminacyjnego"
        />
        <span className="sr-only">Ładowanie arkusza egzaminacyjnego…</span>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="max-w-[880px] mx-auto px-4 py-7 pb-20">
      <header className="page-header">
        <h1 className="page-title">Archiwum egzaminów</h1>
        <p className="page-lede">Rozwiązania zadań z ubiegłych lat i wskazówki dla studentów.</p>
      </header>

      <ExamSelector
        years={years}
        terms={terms}
        groups={groups.length > 0 ? groups : ['A', 'B']}
        selectedYear={selectedYear}
        selectedTerm={selectedTerm}
        selectedGroup={selectedGroup}
        getYearExams={getYearExams}
        getTermExams={getTermExams}
        isGroupAvailable={isGroupAvailable}
        onSelect={updateParams}
      />

      {groupData && groupData.tasks && groupData.tasks.length > 0 ? (
        <div className="flex flex-col gap-6">
          {(() => {
            const rawImages: string[] = groupData.images || (groupData.image ? [groupData.image] : []);
            const validImages = rawImages.filter((img: string) => Boolean(assetModules[`/src/assets/${img}`]));
            if (validImages.length === 0) return null;
            return (
              <details className="group bg-ink2 rounded-2xl">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3 font-mono text-[15px] text-txt hover:text-amber transition-colors">
                  <span>
                    Pokaż oryginalny arkusz{validImages.length > 1 ? ` (${validImages.length} strony)` : ''}
                  </span>
                  <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">▾</span>
                </summary>
                <figure className="m-0 px-4 pb-4 flex flex-col items-center">
                <div className={`w-full grid gap-4 ${validImages.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'} justify-items-center`}>
                  {validImages.map((img: string, idx: number) => (
                    <div key={idx} className="w-full flex flex-col items-center">
                      <LazyImage
                        src={assetModules[`/src/assets/${img}`]}
                        alt={`Arkusz ${selectedYear} termin ${selectedTerm} grupa ${selectedGroup} - strona ${idx + 1}`}
                        className="max-h-[380px] w-auto max-w-full rounded-lg object-contain"
                        wrapperClassName="w-full justify-center min-h-[120px]"
                      />
                      {validImages.length > 1 && (
                        <span className="font-mono text-[14px] text-muted mt-2">
                          {selectedTerm === 'L2'
                            ? (idx === 0 ? 'Strona 1: Treść pytań' : 'Strona 2: Załącznik z wykresem ITU-R P.676-13')
                            : `Część ${idx + 1} zapisków egzaminacyjnych`}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                </figure>
              </details>
            );
          })()}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <nav aria-label="Zadania w arkuszu" className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[15px] text-muted">
              <span>Przejdź do:</span>
              {groupData.tasks.map((task: Task) => (
                <a
                  key={task.number}
                  href={`#task-${task.number}`}
                  className="text-txt underline decoration-line underline-offset-4 hover:text-amber hover:decoration-amber transition-colors py-2.5"
                >
                  Zadanie {task.number}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={toggleAllSolutions}
              className="font-mono text-[15px] px-3.5 py-2 rounded-lg border border-line bg-panel text-txt hover:border-amber hover:text-amber transition-colors flex items-center gap-1.5 cursor-pointer select-none"
              title={allSolutionsVisible ? 'Ukryj odpowiedzi we wszystkich zadaniach' : 'Pokaż odpowiedzi we wszystkich zadaniach'}
            >
              {allSolutionsVisible ? (
                <>
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                  Ukryj wszystkie odpowiedzi
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                  Pokaż wszystkie odpowiedzi
                </>
              )}
            </button>
          </div>

          {groupData.tasks.map((task: Task) => {
            const isVisible = taskVisibilityOverrides[task.number] !== undefined
              ? taskVisibilityOverrides[task.number]
              : allSolutionsVisible;

            return (
              <TaskCard
                key={task.number}
                task={task}
                assetModules={assetModules}
                isSolutionVisible={isVisible}
                onToggleSolution={() => {
                  setTaskVisibilityOverrides(prev => ({
                    ...prev,
                    [task.number]: !isVisible
                  }));
                }}
              />
            );
          })}
        </div>
      ) : (
        <ExamEmptyState
          selectedYear={selectedYear}
          selectedTerm={selectedTerm}
          selectedGroup={selectedGroup}
          termNameMap={termNameMap}
          onShowDefault={() => updateParams(2026, 'L1', 'B')}
        />
      )}
      <Footer>FPTiTI · Archiwum egzaminów · powodzenia!</Footer>
    </div>
  );
}
