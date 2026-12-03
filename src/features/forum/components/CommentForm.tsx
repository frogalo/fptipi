import { useState, type FormEvent } from 'react';
import { LIMITS } from '../api/types';

interface CommentFormProps {
  submitting: boolean;
  onSubmit: (input: { author: string; content: string }) => Promise<boolean>;
}

const FIELD =
  'w-full bg-ink border border-line rounded-lg px-3 py-2 text-base sm:text-[16px] text-txt placeholder:text-muted focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber';

export default function CommentForm({ submitting, onSubmit }: CommentFormProps) {
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    if (await onSubmit({ author, content })) setContent('');
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-line/70 bg-panel/70 p-3.5 space-y-3">
      <div className="font-mono text-[15px] font-bold text-txt">Dodaj komentarz</div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          type="text"
          aria-label="Podpis"
          maxLength={LIMITS.author}
          placeholder="Twój podpis (opcjonalnie)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className={FIELD}
        />
        <textarea
          rows={2}
          aria-label="Treść komentarza"
          maxLength={LIMITS.commentContent}
          placeholder="Treść komentarza... (obsługuje Markdown i wzory LaTeX np. $E = mc^2$)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={`${FIELD} sm:col-span-2 resize-y min-h-13`}
        />
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="ml-auto font-mono text-sm px-4 py-1.5 rounded-lg font-bold bg-amber text-ink hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
        >
          {submitting ? 'Wysyłanie...' : 'Opublikuj komentarz'}
        </button>
      </div>
    </form>
  );
}
