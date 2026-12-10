import React, { useEffect, useState } from 'react';
import { SUBMISSION_CHECKLIST, type ChecklistItem } from './data';

const STORAGE_KEY = 'projekt_submission_checklist_v2';

const GROUPS: ChecklistItem['group'][] = [
  'Dokumentacja',
  'Trasa i karty',
  'Obliczenia',
  'Wykresy i korekta',
];

export default function ProjectChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      /* brak dostępu do storage */
    }
  }, [checked]);

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const total = SUBMISSION_CHECKLIST.length;
  const doneCount = SUBMISSION_CHECKLIST.filter((item) => checked[item.id]).length;
  const pct = Math.round((doneCount / total) * 100);

  return (
    <div className="rounded-2xl border border-line bg-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-line">
        <h2 className="text-[20px] font-semibold text-txt m-0">
          Checklista przed oddaniem
        </h2>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[14px] text-txt num">
            <b className={doneCount === total ? 'text-green' : 'text-amber'}>{doneCount}</b> / {total} ({pct}%)
          </span>
          {doneCount > 0 && (
            <button
              type="button"
              onClick={() => setChecked({})}
              className="font-mono text-[13px] text-muted hover:text-amber transition-colors cursor-pointer bg-transparent border border-line rounded-md px-2.5 py-1"
            >
              Wyczyść
            </button>
          )}
        </div>
      </div>

      <div
        className="w-full h-1.5 rounded-full bg-ink2 overflow-hidden mb-4"
        role="progressbar"
        aria-valuenow={doneCount}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label="Postęp sprawdzenia projektu"
      >
        <div className="h-full bg-green transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GROUPS.map((group) => {
          const items = SUBMISSION_CHECKLIST.filter((i) => i.group === group);
          return (
            <div key={group} className="rounded-xl border border-line/80 bg-ink2/50 p-3.5">
              <h3 className="font-mono text-[12px] uppercase tracking-wider text-amber m-0 mb-2.5">
                {group}
              </h3>
              <ul className="list-none m-0 p-0 space-y-2">
                {items.map((item) => {
                  const isDone = !!checked[item.id];
                  return (
                    <li key={item.id} className="max-w-none">
                      <label className="flex items-start gap-2.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggle(item.id)}
                          className="mt-1 h-4 w-4 shrink-0 accent-amber cursor-pointer"
                        />
                        <span
                          className={`text-[15px] leading-snug transition-colors ${
                            isDone ? 'line-through text-muted' : 'text-txt group-hover:text-amber'
                          }`}
                        >
                          {item.label}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
