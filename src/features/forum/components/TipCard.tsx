import { useState } from 'react';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import type { ExamTip } from '../api/types';
import { formatDate } from '../utils';
import CommentSection from './CommentSection';
import { ChatIcon, ChevronDownIcon, HeartIcon } from './icons';

interface TipCardProps {
  tip: ExamTip;
  isTopRated: boolean;
  liked: boolean;
  liking: boolean;
  commentCount: number;
  onLike: () => void;
  onCommentCountChange: (tipId: string, count: number) => void;
}

export default function TipCard({
  tip,
  isTopRated,
  liked,
  liking,
  commentCount,
  onLike,
  onCommentCountChange,
}: TipCardProps) {
  const [expanded, setExpanded] = useState(false);
  // Po pierwszym otwarciu sekcja zostaje zamontowana (ukryta), by nie pobierać komentarzy ponownie
  const [everOpened, setEverOpened] = useState(false);

  const toggleComments = () => {
    setExpanded((v) => !v);
    setEverOpened(true);
  };

  const border = tip.is_pinned
    ? 'border-amber/80 ring-1 ring-amber/40'
    : isTopRated
      ? 'border-amber/50 hover:border-amber'
      : 'border-line hover:border-line/90';

  return (
    <article
      className={`relative rounded-2xl p-5 sm:p-6 transition-all duration-300 border bg-linear-to-br from-panel via-panel to-ink2/60 hover:shadow-[0_8px_30px_rgba(0,0,0,0.35)] ${border}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {tip.is_pinned && (
              <span className="inline-flex items-center gap-1 font-mono font-bold text-[13px] uppercase px-2 py-0.5 rounded-md bg-amber text-on-accent tracking-wider">
                ⭐ Przypięte
              </span>
            )}
            <span className="font-mono text-sm text-muted">{tip.author}</span>
            <span className="font-mono text-sm text-muted">• {formatDate(tip.created_at)}</span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-txt mb-3 leading-snug">{tip.title}</h3>

          <div className="pt-1 border-t border-line/40">
            <MarkdownRenderer content={tip.content} />
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-center">
          <button
            onClick={onLike}
            disabled={liking}
            aria-pressed={liked}
            title={liked ? 'Cofnij polubienie' : 'Pomocna wskazówka! Polub ten wpis'}
            className={`flex flex-col items-center justify-center w-12 sm:w-14 py-2 sm:py-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
              liked
                ? 'bg-amber text-on-accent border-amber font-bold'
                : 'bg-ink border-line text-muted hover:border-amber hover:text-amber'
            }`}
          >
            <HeartIcon filled={liked} className={`w-5 h-5 transition-transform duration-200 ${liked ? 'scale-110 text-on-accent' : ''}`} />
            <span className="font-mono text-sm mt-1 font-bold">{tip.likes}</span>
          </button>
          <span className="font-mono text-[13px] text-muted mt-1 uppercase tracking-wider">
            {liked ? 'Lubisz' : 'Głos'}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-line/40 flex items-center justify-between">
        <button
          type="button"
          onClick={toggleComments}
          aria-expanded={expanded}
          className={`inline-flex items-center gap-2 font-mono text-sm px-3 py-1.5 rounded-xl border transition-all duration-200 cursor-pointer ${
            expanded
              ? 'bg-amber/15 text-amber border-amber/40 font-bold shadow-xs'
              : 'bg-ink/50 text-muted border-line/60 hover:text-txt hover:border-amber/40 hover:bg-panel'
          }`}
        >
          <ChatIcon className="w-4 h-4 text-amber" />
          <span>{commentCount ? `Komentarze (${commentCount})` : 'Komentarze'}</span>
          <ChevronDownIcon
            className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? 'rotate-180 text-amber' : 'text-muted'}`}
          />
        </button>
      </div>

      {everOpened && (
        <div hidden={!expanded}>
          <CommentSection tipId={tip.id} onCountChange={onCommentCountChange} />
        </div>
      )}
    </article>
  );
}
