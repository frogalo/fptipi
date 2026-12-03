import { useRef, useState, type FormEvent } from 'react';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import { LIMITS } from '../api/types';
import MarkdownToolbar from './MarkdownToolbar';

interface TipFormProps {
  onSubmit: (input: { title: string; author: string; content: string }) => Promise<{ isRemote: boolean } | unknown>;
  onClose: () => void;
}

const INPUT =
  'w-full bg-ink border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-[17px] text-txt placeholder:text-muted focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber transition-colors';

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
        active ? 'bg-line text-amber font-bold' : 'text-muted hover:text-txt'
      }`}
    >
      {children}
    </button>
  );
}

export default function TipForm({ onSubmit, onClose }: TipFormProps) {
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<null | 'remote' | 'local'>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSubmit = Boolean(title.trim() && content.trim()) && !submitting;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await onSubmit({ title, author, content });
      const savedRemotely = !(result && typeof result === 'object' && 'isRemote' in result && result.isRemote === false);
      setTitle('');
      setAuthor('');
      setContent('');
      setTab('edit');
      setSuccess(savedRemotely ? 'remote' : 'local');
      // Leave the local-only notice up long enough to read.
      setTimeout(onClose, savedRemotely ? 1500 : 4000);
    } catch (err) {
      setSubmitError(
        `Nie udało się zapisać porady (${err instanceof Error ? err.message : 'błąd połączenia'}). Twój tekst został w formularzu, spróbuj ponownie.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mb-8 rounded-2xl border border-amber/50 bg-panel p-5 sm:p-7 shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between mb-5 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-lg text-txt font-sans">Nowa wskazówka lub notatka</h3>
        </div>
        <div className="flex items-center bg-ink rounded-lg p-1 border border-line text-sm font-mono">
          <TabButton active={tab === 'edit'} onClick={() => setTab('edit')}>Edycja</TabButton>
          <TabButton active={tab === 'preview'} onClick={() => setTab('preview')}>Podgląd Markdown</TabButton>
        </div>
      </div>

      {success ? (
        <div
          role="status"
          className={`py-8 px-4 text-center font-mono text-[16px] rounded-xl border ${
            success === 'remote' ? 'text-green bg-green/10 border-green/30' : 'text-amber bg-amber/10 border-amber/30'
          }`}
        >
          {success === 'remote'
            ? 'Porada opublikowana.'
            : 'Brak połączenia z bazą: porada zapisana tylko na tym urządzeniu i nie jest widoczna dla innych.'}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <label className="sm:col-span-2 block">
              <span className="block font-mono text-sm text-muted mb-1.5">
                Tytuł wskazówki <span className="text-amber">*</span>
              </span>
              <input
                type="text"
                required
                maxLength={LIMITS.title}
                placeholder="np. Skrót myślowy do zadania z wykresu oka i reguły Carsona..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={INPUT}
              />
            </label>
            <label className="block">
              <span className="block font-mono text-sm text-muted mb-1.5">Autor / Pseudonim</span>
              <input
                type="text"
                maxLength={LIMITS.author}
                placeholder="np. Student WI (domyślnie: Anonim)"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={INPUT}
              />
            </label>
          </div>

          {tab === 'edit' ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="tip-content-input" className="font-mono text-sm text-muted">
                  Treść (obsługuje pełny Markdown: **pogrubienie**, *kursywa*, listy, kod, wzory)
                </label>
                <span className="font-mono text-[14px] text-amber-soft">
                  {content.length}/{LIMITS.tipContent}
                </span>
              </div>
              <MarkdownToolbar textareaRef={textareaRef} value={content} onChange={setContent} />
              <textarea
                id="tip-content-input"
                ref={textareaRef}
                rows={6}
                required
                maxLength={LIMITS.tipContent}
                placeholder="Opisz swoje spostrzeżenie, sposób na zapamiętanie wzoru lub pułapkę egzaminacyjną..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-ink border border-line rounded-b-xl px-4 py-3 text-base sm:text-[17px] text-txt placeholder:text-muted leading-relaxed focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber transition-colors"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-ink/80 p-4 min-h-40">
              <div className="font-mono text-sm text-muted mb-2 border-b border-line pb-1">Podgląd na żywo</div>
              {content.trim() ? (
                <MarkdownRenderer content={content} />
              ) : (
                <span className="text-muted text-base italic">
                  Wpisz treść w zakładce &bdquo;Edycja&rdquo;, aby zobaczyć sformatowany podgląd.
                </span>
              )}
            </div>
          )}

          {submitError && (
            <p role="alert" className="m-0 rounded-lg border border-red/40 bg-red/10 px-3.5 py-2.5 text-[16px] text-txt">
              {submitError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-[15px] text-muted font-mono">
              {canSubmit || submitting ? 'Porada od razu będzie widoczna dla innych' : 'Uzupełnij tytuł i treść, aby opublikować'}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-line font-mono text-[15px] text-muted hover:text-txt transition-colors cursor-pointer"
              >
                Anuluj
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="px-5 py-2.5 rounded-xl font-mono text-[16px] font-bold bg-amber text-ink hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {submitting ? 'Zapisywanie…' : 'Opublikuj poradę'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
