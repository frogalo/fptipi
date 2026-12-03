import React from 'react';

interface Term {
  id: string;
  name: string;
}

interface Exam {
  term: string;
  group: string;
}

interface ExamSelectorProps {
  years: number[];
  terms: Term[];
  groups: string[];
  selectedYear: number;
  selectedTerm: string;
  selectedGroup: string;
  getYearExams: (year: number) => Exam[];
  getTermExams: (year: number, termId: string) => Exam[];
  isGroupAvailable: (year: number, termId: string, group: string) => boolean;
  onSelect: (year: number, term: string, group: string) => void;
}

export default function ExamSelector({
  years,
  terms,
  groups,
  selectedYear,
  selectedTerm,
  selectedGroup,
  getYearExams,
  getTermExams,
  isGroupAvailable,
  onSelect,
}: ExamSelectorProps) {
  const optionClass = (active: boolean, extra = '') =>
    `font-mono text-[16px] px-3.5 py-2 rounded-lg border cursor-pointer transition-colors whitespace-nowrap ${extra} ${
      active
        ? 'bg-amber/10 border-amber text-amber font-bold'
        : 'border-line bg-panel text-txt hover:border-amber/60 hover:text-amber'
    }`;

  const rowClass = 'grid grid-cols-1 sm:grid-cols-[8.5rem_1fr] gap-2 sm:gap-4 items-start py-3';
  const labelClass = 'font-mono text-[14px] uppercase tracking-[0.12em] text-muted sm:pt-2.5';

  return (
    <div className="mb-6 border-b border-line pb-3" role="group" aria-label="Wybór arkusza">
      <div className={rowClass}>
        <span className={labelClass}>Rok</span>
        <div className="flex flex-wrap gap-2">
          {years.map((y) => {
            const count = getYearExams(y).length;
            return (
              <button
                key={y}
                type="button"
                aria-pressed={selectedYear === y}
                onClick={() => onSelect(y, selectedTerm, selectedGroup)}
                className={optionClass(selectedYear === y)}
                title={`${count} ${count === 1 ? 'arkusz' : count < 5 ? 'arkusze' : 'arkuszy'}`}
              >
                {y}
              </button>
            );
          })}
        </div>
      </div>

      <div className={rowClass}>
        <span className={labelClass}>Termin</span>
        <div className="flex flex-wrap gap-2">
          {terms.map((t) => {
            if (getTermExams(selectedYear, t.id).length === 0) return null;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={selectedTerm === t.id}
                onClick={() => onSelect(selectedYear, t.id, selectedGroup)}
                className={optionClass(selectedTerm === t.id)}
              >
                {t.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className={rowClass}>
        <span className={labelClass}>Grupa</span>
        <div className="flex flex-wrap gap-2">
          {groups.map((g) => {
            const available = isGroupAvailable(selectedYear, selectedTerm, g);
            return (
              <button
                key={g}
                type="button"
                aria-pressed={selectedGroup === g}
                onClick={() => onSelect(selectedYear, selectedTerm, g)}
                className={optionClass(selectedGroup === g, available ? '' : 'opacity-60')}
                title={available ? undefined : 'Brak arkusza dla tej grupy w wybranym terminie'}
              >
                Grupa {g}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
