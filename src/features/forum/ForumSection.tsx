import { useMemo, useState } from 'react';
import ForumToolbar from './components/ForumToolbar';
import TipCard from './components/TipCard';
import TipForm from './components/TipForm';
import { PlusIcon, Spinner } from './components/icons';
import { useForumTips } from './hooks/useForumTips';
import { filterAndSortTips, type TipSort } from './utils';

interface ForumSectionProps {
  initialLimit?: number;
}

export default function ForumSection({ initialLimit }: ForumSectionProps) {
  const { tips, loading, error, reload, likedIds, likingId, toggleLike, addTip, commentCounts, setCommentCount } =
    useForumTips();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [sortBy, setSortBy] = useState<TipSort>('likes');
  const [query, setQuery] = useState('');

  const visibleTips = useMemo(() => {
    const sorted = filterAndSortTips(tips, query, sortBy);
    return initialLimit ? sorted.slice(0, initialLimit) : sorted;
  }, [tips, query, sortBy, initialLimit]);

  return (
    <section id="forum-porady" className="scroll-mt-8 mb-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pt-2 pb-6 mb-6">
        <div>
          <h1 className="page-title">Porady egzaminacyjne</h1>
          <p className="page-lede">
            Sprawdzone rady od studentów: pułapki na egzaminie, kluczowe wzory i sposoby rozwiązywania zadań.
            Głosuj na najbardziej pomocne.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsFormOpen((v) => !v)}
            aria-expanded={isFormOpen}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-[16px] font-bold bg-amber text-on-accent hover:brightness-110 transition-[filter] duration-150 cursor-pointer"
          >
            <PlusIcon className={`w-4 h-4 transition-transform duration-300 ${isFormOpen ? 'rotate-45' : ''}`} />
            <span>{isFormOpen ? 'Zamknij formularz' : 'Dodaj poradę'}</span>
          </button>
        </div>
      </div>

      {isFormOpen && <TipForm onSubmit={addTip} onClose={() => setIsFormOpen(false)} />}

      {!loading && error && (
        <div
          role="alert"
          className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-line bg-panel px-4 py-3.5"
        >
          <p className="m-0 text-[17px] text-txt">
            {tips.length > 0
              ? 'Nie można połączyć się z bazą porad. Pokazujemy kopię zapisaną na tym urządzeniu.'
              : 'Nie można połączyć się z bazą porad. Sprawdź połączenie z internetem.'}
          </p>
          <button
            type="button"
            onClick={reload}
            className="shrink-0 self-start sm:self-auto font-mono text-[15px] px-4 py-2 rounded-lg border border-line text-txt hover:border-amber hover:text-amber transition-colors cursor-pointer"
          >
            Spróbuj ponownie
          </button>
        </div>
      )}

      <ForumToolbar query={query} onQueryChange={setQuery} sortBy={sortBy} onSortChange={setSortBy} />

      {loading ? (
        <div className="py-14 text-center">
          <Spinner className="w-8 h-8 mb-3" />
          <div className="font-mono text-[15px] text-muted">Ładowanie porad…</div>
        </div>
      ) : visibleTips.length === 0 && query.trim() ? (
        <p className="py-10 text-center text-[17px] text-muted m-0">
          Brak porad pasujących do „{query.trim()}”.{' '}
          <button type="button" onClick={() => setQuery('')} className="underline underline-offset-4 hover:text-amber cursor-pointer">
            Wyczyść wyszukiwanie
          </button>
        </p>
      ) : visibleTips.length === 0 && error ? null : visibleTips.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-10 text-center">
          <h2 className="text-[19px] font-semibold text-txt mb-1">Nie ma jeszcze porad</h2>
          <p className="text-[17px] text-muted mb-4 max-w-md mx-auto">
            Podziel się pierwszą poradą albo sprawdzonym sposobem na zadanie.
          </p>
          <button
            onClick={() => {
              setQuery('');
              setIsFormOpen(true);
            }}
            className="font-mono text-[15px] px-4 py-2 rounded-xl bg-amber text-on-accent font-bold hover:brightness-110 cursor-pointer"
          >
            Dodaj pierwszą poradę
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {visibleTips.map((tip, index) => (
            <TipCard
              key={tip.id}
              tip={tip}
              isTopRated={index === 0 && sortBy === 'likes' && tip.likes > 0}
              liked={likedIds.includes(tip.id)}
              liking={likingId === tip.id}
              commentCount={commentCounts[tip.id] || 0}
              onLike={() => toggleLike(tip)}
              onCommentCountChange={setCommentCount}
            />
          ))}
        </div>
      )}
    </section>
  );
}
