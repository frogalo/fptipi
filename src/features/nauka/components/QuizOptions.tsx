import { Latex } from '@/components/Latex';

interface QuizOptionsProps {
  questionId: string;
  options: readonly string[];
  correctIndex: number;
  selected: number | null;
  submitted: boolean;
  eliminated: number[];
  onSelect: (idx: number) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

function optionStyles(state: { eliminated: boolean; submitted: boolean; correct: boolean; selected: boolean }) {
  if (state.eliminated)
    return {
      button: 'border-line/30 bg-ink/30 text-muted/30 cursor-not-allowed opacity-40 line-through',
      letter: 'bg-ink2/30 border-line/20 text-muted/30',
    };
  if (state.submitted && state.correct)
    return { button: 'border-green bg-green/10 text-txt ring-1 ring-green', letter: 'bg-green text-on-accent font-bold' };
  if (state.submitted && state.selected)
    return { button: 'border-red bg-red/10 text-txt ring-1 ring-red', letter: 'bg-red text-on-accent font-bold' };
  if (state.submitted) return { button: 'border-line/60 bg-ink2/40 text-muted', letter: 'bg-ink border-line text-muted' };
  if (state.selected)
    return { button: 'border-amber bg-amber/10 text-txt ring-1 ring-amber', letter: 'bg-amber text-on-accent font-bold' };
  return {
    button: 'border-line bg-panel2/60 hover:bg-ink2 hover:border-amber/40 text-txt',
    letter: 'bg-ink border-line text-muted',
  };
}

export default function QuizOptions({
  questionId,
  options,
  correctIndex,
  selected,
  submitted,
  eliminated,
  onSelect,
}: QuizOptionsProps) {
  return (
    <div className="space-y-3">
      {options.map((option, i) => {
        const isEliminated = eliminated.includes(i);
        const isSelected = selected === i;
        const isCorrect = i === correctIndex;
        const s = optionStyles({ eliminated: isEliminated, submitted, correct: isCorrect, selected: isSelected });

        return (
          <button
            key={`${questionId}-${i}`}
            onClick={() => onSelect(i)}
            disabled={submitted || isEliminated}
            aria-pressed={isSelected}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start gap-3.5 cursor-pointer ${s.button}`}
          >
            <span
              className={`font-mono text-[15px] font-bold w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 ${s.letter}`}
            >
              {LETTERS[i]}
            </span>
            <Latex content={option} className="text-[16px] md:text-[17px] leading-relaxed flex-1 font-sans" />
            {submitted && isCorrect && <span className="text-green text-sm font-mono font-bold shrink-0 mt-1">POPRAWNA</span>}
            {submitted && isSelected && !isCorrect && (
              <span className="text-red text-sm font-mono font-bold shrink-0 mt-1">BŁĘDNA</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
