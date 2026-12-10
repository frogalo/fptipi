import { useState } from 'react';
import { QUIZ_CATEGORIES } from '@/data/quizQuestions';

interface QuestionFiltersProps {
  category: string;
  onCategoryChange: (id: string) => void;
  onlyTier1: boolean;
  onToggleTier1: () => void;
  onlyReview: boolean;
  onToggleReview: () => void;
  reviewCount: number;
  isShuffled: boolean;
  onToggleShuffle: () => void;
  onReshuffle: () => void;
}

const toggleClass = (active: boolean, activeClass: string) =>
  `px-3 py-2 rounded-lg text-[15px] font-mono transition-colors border flex items-center gap-1.5 cursor-pointer ${
    active ? `${activeClass} font-bold` : 'bg-panel border-line text-txt hover:border-amber hover:text-amber'
  }`;

export default function QuestionFilters(props: QuestionFiltersProps) {
  const [open, setOpen] = useState(false);
  const activeCount = [props.onlyTier1, props.onlyReview, props.isShuffled].filter(Boolean).length;
  return (
    <div className="flex flex-col gap-2.5">
      {/* Kategorie: na telefonie jeden przewijany rząd z wygaszeniem przy prawej krawędzi */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0 [scrollbar-width:none] [mask-image:linear-gradient(to_right,#000_85%,transparent)] sm:[mask-image:none]">
        {QUIZ_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            aria-pressed={props.category === cat.id}
            onClick={() => props.onCategoryChange(cat.id)}
            className={`shrink-0 whitespace-nowrap px-3 py-2 rounded-lg text-[15px] font-mono transition-colors border cursor-pointer ${
              props.category === cat.id
                ? 'bg-amber/10 text-amber border-amber font-bold'
                : 'bg-panel border-line text-txt hover:border-amber hover:text-amber'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="nauka-filters"
        className="sm:hidden self-start min-h-11 px-3 rounded-lg border border-line bg-panel text-[15px] font-mono text-txt flex items-center gap-2 cursor-pointer"
      >
        Filtry{activeCount > 0 && <span className="text-amber font-bold">({activeCount})</span>}
        <span aria-hidden="true" className="text-muted">{open ? '▴' : '▾'}</span>
      </button>

      <div id="nauka-filters" className={`${open ? 'flex' : 'hidden'} sm:flex flex-wrap items-center gap-2`}>
        <span className="font-mono text-[14px] text-muted mr-1">Pokaż:</span>
        <button
          aria-pressed={props.onlyTier1}
          onClick={props.onToggleTier1}
          className={toggleClass(props.onlyTier1, 'bg-green/10 text-green border-green/50')}
        >
          Tylko pewniaki
        </button>

        <button
          aria-pressed={props.onlyReview}
          onClick={props.onToggleReview}
          className={toggleClass(props.onlyReview, 'bg-red/10 text-red border-red/50')}
        >
          Do powtórki ({props.reviewCount})
        </button>

        <div className="flex items-center gap-1">
          <button
            aria-pressed={props.isShuffled}
            onClick={props.onToggleShuffle}
            className={toggleClass(props.isShuffled, 'bg-blue/10 text-blue border-blue/50')}
            title="Włącz lub wyłącz losową kolejność pytań"
          >
            {props.isShuffled ? 'Losowo (aktywne)' : 'Losowo'}
          </button>
          {props.isShuffled && (
            <button
              onClick={props.onReshuffle}
              className="px-3 py-2 rounded-lg text-[15px] font-mono transition-colors border bg-blue/10 text-blue border-blue/40 hover:bg-blue/20 cursor-pointer"
              title="Przetasuj pytania ponownie"
            >
              Przetasuj
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
