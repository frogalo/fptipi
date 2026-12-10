import MarkdownRenderer from '@/components/MarkdownRenderer';
import type { ExamComment } from '../api/types';
import { formatDate } from '../utils';
import { HeartIcon } from './icons';

interface CommentItemProps {
  comment: ExamComment;
  liked: boolean;
  liking: boolean;
  onLike: () => void;
}

export default function CommentItem({ comment, liked, liking, onLike }: CommentItemProps) {
  const likes = comment.likes || 0;
  return (
    <div className="rounded-xl border border-line/50 bg-ink/50 p-3.5 sm:p-4 text-sm sm:text-base">
      <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-line/30">
        <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-txt">
          <span className="w-1.5 h-1.5 rounded-full bg-amber inline-block" />
          {comment.author}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[13px] text-muted">{formatDate(comment.created_at)}</span>
          <button
            type="button"
            onClick={onLike}
            disabled={liking}
            aria-pressed={liked}
            title={liked ? 'Cofnij polubienie komentarza' : 'Polub ten komentarz'}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[14px] transition-all cursor-pointer ${
              liked
                ? 'bg-amber text-on-accent border-amber font-bold shadow-xs'
                : 'bg-panel/60 border-line text-muted hover:text-txt hover:border-amber/50'
            }`}
          >
            <HeartIcon filled={liked} className={`w-3 h-3 transition-transform ${liked ? 'scale-110' : ''}`} />
            <span>{likes}</span>
          </button>
        </div>
      </div>
      <div className="text-txt/90">
        <MarkdownRenderer content={comment.content} />
      </div>
    </div>
  );
}
