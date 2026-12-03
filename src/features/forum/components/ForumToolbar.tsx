import type { TipSort } from '../utils';
import { SearchIcon } from './icons';

interface ForumToolbarProps {
  query: string;
  onQueryChange: (q: string) => void;
  sortBy: TipSort;
  onSortChange: (s: TipSort) => void;
}

const SORTS: { value: TipSort; label: string; title: string }[] = [
  { value: 'likes', label: 'Najlepsze', title: 'Sortuj według liczby polubień (najbardziej pomocne na górze)' },
  { value: 'recent', label: 'Najnowsze', title: 'Sortuj od najnowszych' },
];

export default function ForumToolbar({ query, onQueryChange, sortBy, onSortChange }: ForumToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 mb-6">
      <div className="relative flex-1 max-w-md">
        <input
          type="search"
          aria-label="Szukaj porad"
          placeholder="Szukaj porad"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="w-full bg-panel border border-line rounded-xl pl-9 pr-3.5 py-2.5 text-base sm:text-[17px] text-txt placeholder:text-muted focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber transition-all"
        />
        <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      </div>

      <div
        role="group"
        aria-label="Sortowanie"
        className="flex items-center bg-panel border border-line rounded-xl p-1 text-[15px] font-mono shrink-0 self-start sm:self-auto"
      >
        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => onSortChange(s.value)}
            title={s.title}
            aria-pressed={sortBy === s.value}
            className={`px-3 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              sortBy === s.value ? 'bg-line text-amber font-bold' : 'text-muted hover:text-txt'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
