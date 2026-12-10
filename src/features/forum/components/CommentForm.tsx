import { useState, type FormEvent } from 'react';
import { LIMITS } from '../api/types';

interface CommentFormProps {
  submitting: boolean;
  onSubmit: (input: { author: string; content: string }) => Promise<boolean>;
}

const FIELD =
  'w-full bg-ink border border-line rounded-lg px-3 py-2 text-base sm:text-[16px] text-txt placeholder:text-muted focus:border-amber focus:ring-1 focus:ring-amber';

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
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[14px] text-muted">Podpis (opcjonalnie)</span>
          <input
            type="text"
            maxLength={LIMITS.author}
            placeholder="np. Ania, 2. rok"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className={FIELD}
          />
        </label>
        <label className="flex flex-col gap-1 sm:col-span-2">
          <span className="font-mono text-[14px] text-muted">Treść komentarza</span>
          <textarea
            rows={2}
            required
            placeholder="Obsługuje Markdown i wzory LaTeX, np. $E = mc^2$"
            maxLength={LIMITS.commentContent}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={`${FIELD} resize-y min-h-13`}
          />
        </label>
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="ml-auto font-mono text-sm px-4 py-1.5 rounded-lg font-bold bg-amber text-on-accent hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
        >
          {submitting ? 'Wysyłanie…' : 'Opublikuj komentarz'}
        </button>
      </div>
    </form>
  );
}
