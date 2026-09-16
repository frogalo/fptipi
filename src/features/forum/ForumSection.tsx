import React, { useState, useEffect, useMemo } from 'react';
import {
  fetchExamTips,
  createExamTip,
  toggleTipLike,
  getLocalLikedTipIds,
  setLocalLikedTipIds,
  ExamTip,
  ExamComment,
  fetchCommentsForTip,
  fetchCommentsCounts,
  createExamComment,
  toggleCommentLike,
  getLocalLikedCommentIds,
  setLocalLikedCommentIds,
  SUPABASE_SETUP_SQL,
} from '@/lib/supabaseClient';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import { typesetMathJax } from '@/utils/mathjax';

interface ForumSectionProps {
  initialLimit?: number;
  showFullPageLink?: boolean;
}

export default function ForumSection({ initialLimit, showFullPageLink = false }: ForumSectionProps) {
  const [tips, setTips] = useState<ExamTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRemote, setIsRemote] = useState(true);
  const [needsSqlSetup, setNeedsSqlSetup] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filtrowanie i sortowanie
  const [sortBy, setSortBy] = useState<'likes' | 'recent'>('likes');
  const [searchQuery, setSearchQuery] = useState('');

  // Polubienia
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [likingId, setLikingId] = useState<string | null>(null);

  // Komentarze
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentsByTip, setCommentsByTip] = useState<Record<string, ExamComment[]>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentAuthors, setCommentAuthors] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<Record<string, boolean>>({});
  const [likedCommentIds, setLikedCommentIds] = useState<string[]>([]);
  const [likingCommentId, setLikingCommentId] = useState<string | null>(null);

  // Formularz dodawania
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formTab, setFormTab] = useState<'edit' | 'preview'>('edit');
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formContent, setFormContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  // Pomocnik SQL Supabase
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  // Ładowanie porad
  const loadTips = async () => {
    setLoading(true);
    try {
      const res = await fetchExamTips();
      setTips(res.tips);
      setIsRemote(res.isRemote);
      setNeedsSqlSetup(!!res.needsSqlSetup);
      setErrorMessage(res.error || null);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Błąd ładowania porad');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTips();
    setLikedIds(getLocalLikedTipIds());
    setLikedCommentIds(getLocalLikedCommentIds());
    fetchCommentsCounts().then((counts) => {
      setCommentCounts(counts);
    });
  }, []);

  // Wymuszenie przetworzenia MathJax po załadowaniu porad lub zmianie filtrów
  useEffect(() => {
    if (tips.length > 0) {
      const timer = setTimeout(() => {
        typesetMathJax();
      }, 70);
      return () => clearTimeout(timer);
    }
  }, [tips, formTab, isFormOpen, sortBy, searchQuery]);

  // Obsługa polubień
  const handleLike = async (tipId: string, currentLikes: number) => {
    if (likingId) return;
    setLikingId(tipId);

    const isAlreadyLiked = likedIds.includes(tipId);
    const newLikes = isAlreadyLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1;
    const newLikedIds = isAlreadyLiked
      ? likedIds.filter((id) => id !== tipId)
      : [...likedIds, tipId];

    // Optymistyczna aktualizacja lokalna
    setLikedIds(newLikedIds);
    setLocalLikedTipIds(newLikedIds);
    setTips((prev) =>
      prev.map((t) => (t.id === tipId ? { ...t, likes: newLikes } : t))
    );

    await toggleTipLike(tipId, newLikes);
    setLikingId(null);
  };

  // Otwieranie / zamykanie komentarzy dla danego posta
  const toggleComments = async (tipId: string) => {
    const willOpen = !expandedComments[tipId];
    setExpandedComments((prev) => ({ ...prev, [tipId]: willOpen }));

    if (willOpen && !commentsByTip[tipId]) {
      setLoadingComments((prev) => ({ ...prev, [tipId]: true }));
      try {
        const res = await fetchCommentsForTip(tipId);
        setCommentsByTip((prev) => ({ ...prev, [tipId]: res.comments }));
        setCommentCounts((prev) => ({ ...prev, [tipId]: res.comments.length }));
        setTimeout(() => {
          typesetMathJax();
        }, 70);
      } finally {
        setLoadingComments((prev) => ({ ...prev, [tipId]: false }));
      }
    }
  };

  // Dodawanie komentarza do posta
  const handleAddComment = async (e: React.FormEvent, tipId: string) => {
    e.preventDefault();
    const content = (commentDrafts[tipId] || '').trim();
    if (!content) return;

    const author = (commentAuthors[tipId] || '').trim() || 'Anonimowy Student';
    setSubmittingComment((prev) => ({ ...prev, [tipId]: true }));

    try {
      const res = await createExamComment(tipId, { author, content });
      setCommentsByTip((prev) => ({
        ...prev,
        [tipId]: [...(prev[tipId] || []), res.comment],
      }));
      setCommentCounts((prev) => ({
        ...prev,
        [tipId]: (prev[tipId] || 0) + 1,
      }));
      setCommentDrafts((prev) => ({ ...prev, [tipId]: '' }));
      setTimeout(() => {
        typesetMathJax();
      }, 70);
    } catch (err) {
      console.error('Błąd dodawania komentarza:', err);
    } finally {
      setSubmittingComment((prev) => ({ ...prev, [tipId]: false }));
    }
  };

  // Polubienie / odpolubienie pojedynczego komentarza
  const handleLikeComment = async (tipId: string, commentId: string, currentLikes: number) => {
    if (likingCommentId) return;
    setLikingCommentId(commentId);

    const isAlreadyLiked = likedCommentIds.includes(commentId);
    const newLikes = isAlreadyLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1;
    const newLikedIds = isAlreadyLiked
      ? likedCommentIds.filter((id) => id !== commentId)
      : [...likedCommentIds, commentId];

    setLikedCommentIds(newLikedIds);
    setLocalLikedCommentIds(newLikedIds);

    // Optymistyczna aktualizacja w commentsByTip
    setCommentsByTip((prev) => {
      const tipComments = prev[tipId];
      if (!tipComments) return prev;
      return {
        ...prev,
        [tipId]: tipComments.map((c) =>
          c.id === commentId ? { ...c, likes: newLikes } : c
        ),
      };
    });

    await toggleCommentLike(tipId, commentId, newLikes);
    setLikingCommentId(null);
  };

  // Dodawanie formatowania Markdown do pola edycji
  const insertMarkdown = (prefix: string, suffix: string = '', defaultText: string = '') => {
    const textarea = document.getElementById('tip-content-input') as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = formContent;
    const selectedText = currentVal.substring(start, end) || defaultText;
    const replacement = `${prefix}${selectedText}${suffix}`;

    const nextVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    setFormContent(nextVal);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
    }, 50);
  };

  // Wysyłanie nowej porady
  const handleSubmitTip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    setIsSubmitting(true);
    setFormSuccess(false);

    try {
      const result = await createExamTip({
        title: formTitle,
        author: formAuthor.trim() || 'Anonimowy Student',
        category: 'Ogólne',
        content: formContent,
      });

      setTips((prev) => [result.tip, ...prev.filter((t) => t.id !== result.tip.id)]);
      setFormTitle('');
      setFormAuthor('');
      setFormContent('');
      setFormSuccess(true);
      setFormTab('edit');

      setTimeout(() => {
        setIsFormOpen(false);
        setFormSuccess(false);
      }, 1500);
    } catch (err: any) {
      alert('Nie udało się zapisać porady: ' + (err?.message || 'Błąd'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
    setSqlCopied(true);
    setTimeout(() => setSqlCopied(false), 2500);
  };

  // Filtrowanie i sortowanie listy
  const filteredTips = useMemo(() => {
    return tips
      .filter((t) => {
        const matchesSearch =
          !searchQuery.trim() ||
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.author.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      })
      .sort((a, b) => {
        // Przypięte zawsze na samej górze
        if (a.is_pinned && !b.is_pinned) return -1;
        if (!a.is_pinned && b.is_pinned) return 1;

        if (sortBy === 'likes') {
          // Najwięcej polubień na samej górze
          if (b.likes !== a.likes) return b.likes - a.likes;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        } else {
          // Najnowsze
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
      });
  }, [tips, searchQuery, sortBy]);

  const displayedTips = initialLimit ? filteredTips.slice(0, initialLimit) : filteredTips;

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <section id="forum-porady" className="scroll-mt-8 mb-14">
      {/* Nagłówek Sekcji */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber font-semibold">
              Baza wiedzy & Tips & Tricks
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-txt leading-tight flex items-center gap-3">
            <span>Forum i Wskazówki Egzaminacyjne</span>
          </h2>
          <p className="text-muted text-sm sm:text-base mt-1 max-w-3xl leading-relaxed">
            Sprawdzone rady od studentów, pułapki na egzaminie z FPTiTI, kluczowe wzory i metody rozwiązywania zadań.
            Głosuj na najbardziej pomocne wskazówki!
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsFormOpen(!isFormOpen)}
            className="group relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-bold bg-amber text-ink hover:brightness-110 shadow-[0_0_20px_rgba(245,158,11,0.25)] transition-all duration-200 cursor-pointer hover:scale-[1.02]"
          >
            <svg
              className={`w-4 h-4 transition-transform duration-300 ${isFormOpen ? 'rotate-45' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            <span>{isFormOpen ? 'Zamknij formularz' : 'Dodaj poradę'}</span>
          </button>
        </div>
      </div>



      {/* Formularz Dodawania Porady */}
      {isFormOpen && (
        <div className="mb-8 rounded-2xl border-2 border-amber/60 bg-linear-to-b from-panel via-panel to-ink2 p-5 sm:p-7 shadow-[0_10px_35px_rgba(0,0,0,0.45),0_0_25px_rgba(245,158,11,0.1)] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between mb-5 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber animate-pulse" />
              <h3 className="font-bold text-lg text-white font-sans">
                Nowa wskazówka lub notatka
              </h3>
            </div>
            <div className="flex items-center bg-ink rounded-lg p-1 border border-line text-xs font-mono">
              <button
                type="button"
                onClick={() => setFormTab('edit')}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                  formTab === 'edit'
                    ? 'bg-amber text-ink font-bold shadow-sm'
                    : 'text-muted hover:text-white'
                }`}
              >
                Edycja
              </button>
              <button
                type="button"
                onClick={() => setFormTab('preview')}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                  formTab === 'preview'
                    ? 'bg-amber text-ink font-bold shadow-sm'
                    : 'text-muted hover:text-white'
                }`}
              >
                Podgląd Markdown
              </button>
            </div>
          </div>

          {formSuccess ? (
            <div className="py-8 text-center text-green-400 font-mono text-sm bg-green-500/10 rounded-xl border border-green-500/30">
              🎉 Porada została pomyślnie opublikowana!
            </div>
          ) : (
            <form onSubmit={handleSubmitTip} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-xs text-muted mb-1.5">
                    Tytuł wskazówki <span className="text-amber">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="np. Skrót myślowy do zadania z wykresu oka i reguły Carsona..."
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full bg-ink border border-line rounded-xl px-3.5 py-2.5 text-sm text-txt focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber transition-colors"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs text-muted mb-1.5">
                    Autor / Pseudonim
                  </label>
                  <input
                    type="text"
                    placeholder="np. Student WI (domyślnie: Anonim)"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    className="w-full bg-ink border border-line rounded-xl px-3.5 py-2.5 text-sm text-txt focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber transition-colors"
                  />
                </div>
              </div>



              {formTab === 'edit' ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-mono text-xs text-muted">
                      Treść (obsługuje pełny Markdown: **pogrubienie**, *kursywa*, listy, kod, wzory)
                    </label>
                    <span className="font-mono text-[11px] text-amber-soft">
                      Markdown włączony
                    </span>
                  </div>

                  {/* Pasek narzędzi formatowania */}
                  <div className="flex flex-wrap gap-1.5 p-1.5 bg-ink2 border border-b-0 border-line rounded-t-xl text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => insertMarkdown('**', '**', 'pogrubiony tekst')}
                      title="Pogrubienie"
                      className="px-2.5 py-1 rounded bg-panel border border-line/60 hover:border-amber hover:text-amber text-txt transition-colors cursor-pointer"
                    >
                      <strong>B</strong>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('*', '*', 'kursywa')}
                      title="Kursywa"
                      className="px-2.5 py-1 rounded bg-panel border border-line/60 hover:border-amber hover:text-amber text-txt italic transition-colors cursor-pointer"
                    >
                      <em>I</em>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('`', '`', 'kod/wzor')}
                      title="Kod / Wzór liniowy"
                      className="px-2.5 py-1 rounded bg-panel border border-line/60 hover:border-amber hover:text-amber text-txt transition-colors cursor-pointer"
                    >
                      &lt;/&gt;
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('> ', '', 'Ważna uwaga lub zasada')}
                      title="Cytat / Wyróżnienie"
                      className="px-2.5 py-1 rounded bg-panel border border-line/60 hover:border-amber hover:text-amber text-txt transition-colors cursor-pointer"
                    >
                      &rdquo;
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('- ', '', 'element listy')}
                      title="Lista punktowana"
                      className="px-2.5 py-1 rounded bg-panel border border-line/60 hover:border-amber hover:text-amber text-txt transition-colors cursor-pointer"
                    >
                      • Lista
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown('1. ', '', 'krok pierwszy')}
                      title="Lista numerowana"
                      className="px-2.5 py-1 rounded bg-panel border border-line/60 hover:border-amber hover:text-amber text-txt transition-colors cursor-pointer"
                    >
                      1. Numeracja
                    </button>
                  </div>

                  <textarea
                    id="tip-content-input"
                    rows={6}
                    required
                    placeholder="Opisz swoje spostrzeżenie, sposób na zapamiętanie wzoru lub pułapkę egzaminacyjną..."
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    className="w-full bg-ink border border-line rounded-b-xl px-4 py-3 text-sm text-txt font-sans leading-relaxed focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber transition-colors"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-line bg-ink/80 p-4 min-h-40">
                  <div className="font-mono text-xs text-muted mb-2 border-b border-line pb-1">
                    <span>Podgląd na żywo</span>
                  </div>
                  {formContent.trim() ? (
                    <MarkdownRenderer content={formContent} />
                  ) : (
                    <span className="text-muted text-sm italic">
                      Wpisz treść w zakładce &bdquo;Edycja&rdquo;, aby zobaczyć sformatowany podgląd.
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-muted font-mono">
                  Wskazówka zostanie natychmiast opublikowana
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 rounded-xl border border-line font-mono text-xs text-muted hover:text-white transition-colors cursor-pointer"
                  >
                    Anuluj
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !formTitle.trim() || !formContent.trim()}
                    className="px-5 py-2 rounded-xl font-mono text-xs sm:text-sm font-bold bg-amber text-ink hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all cursor-pointer"
                  >
                    {isSubmitting ? 'Zapisywanie...' : 'Opublikuj poradę'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Pasek Wyszukiwania i Sortowania */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 mb-6">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Szukaj porad"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-panel border border-line rounded-xl pl-9 pr-3.5 py-2 text-xs sm:text-sm text-txt placeholder:text-muted/70 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber transition-all"
          />
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="flex items-center bg-panel border border-line rounded-xl p-1 text-xs font-mono shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setSortBy('likes')}
            title="Sortuj według liczby polubień (najbardziej pomocne na górze)"
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              sortBy === 'likes'
                ? 'bg-amber text-ink font-bold shadow-xs'
                : 'text-muted hover:text-txt'
            }`}
          >
            <span>Najlepsze</span>
          </button>
          <button
            onClick={() => setSortBy('recent')}
            title="Sortuj od najnowszych"
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              sortBy === 'recent'
                ? 'bg-amber text-ink font-bold shadow-xs'
                : 'text-muted hover:text-txt'
            }`}
          >
            <span>Najnowsze</span>
          </button>
        </div>
      </div>

      {/* Lista Porad */}
      {loading ? (
        <div className="py-14 text-center">
          <div className="inline-block w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin mb-3" />
          <div className="font-mono text-xs text-muted">Ładowanie porad z bazy...</div>
        </div>
      ) : displayedTips.length === 0 ? (
        <div className="rounded-2xl border border-line/80 bg-panel/60 p-10 text-center">
          <div className="text-3xl mb-2">💡</div>
          <h4 className="text-base font-bold text-white mb-1">Brak wskazówek</h4>
          <p className="text-sm text-muted mb-4 max-w-md mx-auto">
            Bądź pierwszą osobą, która podzieli się wskazówką lub sprawdzonym rozwiązaniem!
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setIsFormOpen(true);
            }}
            className="font-mono text-xs px-4 py-2 rounded-xl bg-amber text-ink font-bold hover:brightness-110 cursor-pointer"
          >
            Dodaj pierwszą poradę
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {displayedTips.map((tip, index) => {
            const isLiked = likedIds.includes(tip.id);
            const isTopRated = index === 0 && sortBy === 'likes' && tip.likes > 0;

            return (
              <article
                key={tip.id}
                className={`relative rounded-2xl p-5 sm:p-6 transition-all duration-300 border bg-linear-to-br from-panel via-panel to-ink2/60 hover:shadow-[0_8px_30px_rgba(0,0,0,0.35)] ${
                  tip.is_pinned
                    ? 'border-amber/80 shadow-[0_0_20px_rgba(245,158,11,0.12)] ring-1 ring-amber/40'
                    : isTopRated
                    ? 'border-amber/50 hover:border-amber'
                    : 'border-line hover:border-line/90'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Nagłówek posta */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {tip.is_pinned && (
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-amber text-ink tracking-wider">
                          ⭐ Przypięte
                        </span>
                      )}
                      <span className="font-mono text-xs text-muted">
                        {tip.author}
                      </span>
                      <span className="font-mono text-xs text-muted/60">
                        • {formatDate(tip.created_at)}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white mb-3 leading-snug group-hover:text-amber transition-colors">
                      {tip.title}
                    </h3>

                    {/* Sformatowana treść Markdown */}
                    <div className="pt-1 border-t border-line/40">
                      <MarkdownRenderer content={tip.content} />
                    </div>
                  </div>

                  {/* Widget polubienia (Like button) */}
                  <div className="shrink-0 flex flex-col items-center">
                    <button
                      onClick={() => handleLike(tip.id, tip.likes)}
                      disabled={likingId === tip.id}
                      title={isLiked ? 'Cofnij polubienie' : 'Pomocna wskazówka! Polub ten wpis'}
                      className={`flex flex-col items-center justify-center w-12 sm:w-14 py-2 sm:py-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isLiked
                          ? 'bg-amber text-ink border-amber shadow-[0_0_18px_rgba(245,158,11,0.4)] scale-105 font-bold'
                          : 'bg-ink border-line text-muted hover:border-amber hover:text-amber hover:scale-105'
                      }`}
                    >
                      <svg
                        className={`w-5 h-5 transition-transform duration-200 ${
                          isLiked ? 'scale-110 text-ink fill-current' : 'text-current'
                        }`}
                        fill={isLiked ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                      <span className="font-mono text-xs mt-1 font-bold">
                        {tip.likes}
                      </span>
                    </button>
                    <span className="font-mono text-[10px] text-muted/70 mt-1 uppercase tracking-wider">
                      {isLiked ? 'Lubisz' : 'Głos'}
                    </span>
                  </div>
                </div>

                {/* Dolny pasek posta: Przycisk otwierania komentarzy */}
                <div className="mt-4 pt-3 border-t border-line/40 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => toggleComments(tip.id)}
                    className={`inline-flex items-center gap-2 font-mono text-xs px-3 py-1.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      expandedComments[tip.id]
                        ? 'bg-amber/15 text-amber border-amber/40 font-bold shadow-xs'
                        : 'bg-ink/50 text-muted border-line/60 hover:text-white hover:border-amber/40 hover:bg-panel'
                    }`}
                  >
                    <svg className="w-4 h-4 text-amber" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span>
                      {commentCounts[tip.id] ? `Komentarze (${commentCounts[tip.id]})` : 'Komentarze'}
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        expandedComments[tip.id] ? 'rotate-180 text-amber' : 'text-muted'
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* Rozwijana sekcja komentarzy */}
                {expandedComments[tip.id] && (
                  <div className="mt-4 pt-4 border-t border-line/60 space-y-4 animate-fadeIn">
                    {/* Lista komentarzy */}
                    {loadingComments[tip.id] ? (
                      <div className="py-4 text-center">
                        <div className="inline-block w-5 h-5 border-2 border-amber border-t-transparent rounded-full animate-spin mb-1" />
                        <div className="font-mono text-xs text-muted">Ładowanie komentarzy...</div>
                      </div>
                    ) : (commentsByTip[tip.id] || []).length === 0 ? (
                      <div className="py-3 px-4 rounded-xl bg-ink/40 border border-line/50 text-center font-mono text-xs text-muted">
                        Brak komentarzy pod tym postem. Bądź pierwszą osobą, która go skomentuje!
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {(commentsByTip[tip.id] || []).map((comm) => {
                          const isCommentLiked = likedCommentIds.includes(comm.id);
                          const commentLikes = comm.likes || 0;

                          return (
                            <div
                              key={comm.id}
                              className="rounded-xl border border-line/50 bg-ink/50 p-3.5 sm:p-4 text-xs sm:text-sm"
                            >
                              <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-line/30">
                                <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-txt">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber inline-block" />
                                  {comm.author}
                                </div>
                                <div className="flex items-center gap-2.5">
                                  <span className="font-mono text-[10px] text-muted/60">
                                    {formatDate(comm.created_at)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleLikeComment(tip.id, comm.id, commentLikes)}
                                    disabled={likingCommentId === comm.id}
                                    title={isCommentLiked ? 'Cofnij polubienie komentarza' : 'Polub ten komentarz'}
                                    className={`flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[11px] transition-all cursor-pointer ${
                                      isCommentLiked
                                        ? 'bg-amber text-ink border-amber font-bold shadow-xs'
                                        : 'bg-panel/60 border-line text-muted hover:text-white hover:border-amber/50'
                                    }`}
                                  >
                                    <svg
                                      className={`w-3 h-3 transition-transform ${isCommentLiked ? 'fill-current scale-110' : 'fill-none'}`}
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                      />
                                    </svg>
                                    <span>{commentLikes}</span>
                                  </button>
                                </div>
                              </div>
                              <div className="text-txt/90">
                                <MarkdownRenderer content={comm.content} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Formularz dodawania komentarza */}
                    <form
                      onSubmit={(e) => handleAddComment(e, tip.id)}
                      className="rounded-xl border border-line/70 bg-panel/70 p-3.5 space-y-3"
                    >
                      <div className="font-mono text-xs font-bold text-white flex items-center gap-1.5">
                        <span>💬 Dodaj komentarz</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="sm:col-span-1">
                          <input
                            type="text"
                            placeholder="Twój podpis (opcjonalnie)"
                            value={commentAuthors[tip.id] || ''}
                            onChange={(e) =>
                              setCommentAuthors((prev) => ({ ...prev, [tip.id]: e.target.value }))
                            }
                            className="w-full bg-ink border border-line rounded-lg px-3 py-2 text-xs text-txt placeholder:text-muted/60 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <textarea
                            rows={2}
                            placeholder="Treść komentarza... (obsługuje Markdown i wzory LaTeX np. $E = mc^2$)"
                            value={commentDrafts[tip.id] || ''}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({ ...prev, [tip.id]: e.target.value }))
                            }
                            className="w-full bg-ink border border-line rounded-lg px-3 py-2 text-xs text-txt placeholder:text-muted/60 focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber resize-y min-h-13"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="submit"
                          disabled={submittingComment[tip.id] || !commentDrafts[tip.id]?.trim()}
                          className="ml-auto font-mono text-xs px-4 py-1.5 rounded-lg font-bold bg-amber text-ink hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                        >
                          {submittingComment[tip.id] ? 'Wysyłanie...' : 'Opublikuj komentarz'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
