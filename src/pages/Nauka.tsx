import { useMemo, useState } from 'react';
import Footer from '@/components/Footer';
import { QUIZ_QUESTIONS } from '@/data/quizQuestions';
import Flashcards from '@/features/nauka/components/Flashcards';
import ModeTabs, { NAUKA_PANEL_ID } from '@/features/nauka/components/ModeTabs';
import ProgressStats from '@/features/nauka/components/ProgressStats';
import QuestionBrowser from '@/features/nauka/components/QuestionBrowser';
import QuestionFilters from '@/features/nauka/components/QuestionFilters';
import Quiz from '@/features/nauka/components/Quiz';
import QuizSummary from '@/features/nauka/components/QuizSummary';
import { filterQuestions, type Mode } from '@/features/nauka/progress';
import { useLearningProgress } from '@/features/nauka/useLearningProgress';

const randomSeed = () => Math.floor(Math.random() * 1_000_000) + 1;

export default function Nauka() {
  const learning = useLearningProgress();
  const { progress } = learning;

  const [mode, setMode] = useState<Mode>('flashcards');
  const [category, setCategory] = useState('all');
  const [onlyTier1, setOnlyTier1] = useState(false);
  const [onlyReview, setOnlyReview] = useState(false);
  // Migawka listy "do powtórki" – nie zmienia się w trakcie sesji, by pytania nie znikały
  const [reviewSnapshot, setReviewSnapshot] = useState<string[]>(progress.reviewIds);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [sessionNonce, setSessionNonce] = useState(0);

  const questions = useMemo(
    () => filterQuestions(QUIZ_QUESTIONS, { category, onlyTier1, onlyReview, reviewIds: reviewSnapshot, shuffleSeed }),
    [category, onlyTier1, onlyReview, reviewSnapshot, shuffleSeed]
  );

  // Zmiana klucza resetuje stan fiszek i quizu (indeks, zaznaczenia, podpowiedzi)
  const sessionKey = `${category}|${onlyTier1}|${onlyReview}|${shuffleSeed}|${sessionNonce}`;

  const restartSession = () => {
    setQuizFinished(false);
    setSessionNonce((n) => n + 1);
  };

  const enableReviewOnly = () => {
    setReviewSnapshot(progress.reviewIds);
    setOnlyReview(true);
    restartSession();
  };

  const resetFilters = () => {
    setCategory('all');
    setOnlyTier1(false);
    setOnlyReview(false);
    restartSession();
  };

  const handleResetProgress = () => learning.resetAll();

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6">
      <header className="page-header">
        <h1 className="page-title">Fiszki i test ABCD</h1>
        <p className="page-lede">
          Powtórka przed egzaminem na podstawie podręcznika i analizy 18 arkuszy z lat 2017–2026. Obejmuje wyłącznie
          pojęcia, wzory, wykresy i zadania obliczeniowe, które realnie pojawiają się na egzaminach.
        </p>
        <ProgressStats
          masteredCount={progress.masteredIds.length}
          reviewCount={progress.reviewIds.length}
          totalQuestions={QUIZ_QUESTIONS.length}
          streak={learning.streak}
          bestStreak={learning.bestStreak}
          score={learning.score}
          onReset={handleResetProgress}
        />
      </header>

      <div className="space-y-4 mb-6">
        <ModeTabs mode={mode} onChange={setMode} totalQuestions={QUIZ_QUESTIONS.length} />
        <QuestionFilters
          category={category}
          onCategoryChange={(c) => {
            setCategory(c);
            setQuizFinished(false);
          }}
          onlyTier1={onlyTier1}
          onToggleTier1={() => {
            setOnlyTier1((v) => !v);
            setQuizFinished(false);
          }}
          onlyReview={onlyReview}
          onToggleReview={() => (onlyReview ? (setOnlyReview(false), setQuizFinished(false)) : enableReviewOnly())}
          reviewCount={progress.reviewIds.length}
          isShuffled={shuffleSeed !== 0}
          onToggleShuffle={() => {
            setShuffleSeed((s) => (s ? 0 : randomSeed()));
            setQuizFinished(false);
          }}
          onReshuffle={() => {
            setShuffleSeed(randomSeed());
            setQuizFinished(false);
          }}
        />
      </div>

      <div id={NAUKA_PANEL_ID} role="tabpanel" aria-labelledby={`nauka-tab-${mode}`}>
      {questions.length === 0 && (
        <div className="border border-line bg-panel rounded-2xl p-12 text-center my-8">
          <h3 className="text-xl font-bold text-txt">Brak pytań spełniających wybrane kryteria</h3>
          <p className="text-muted text-base mt-1 max-w-md mx-auto">
            Zmień kategorię lub wyłącz filtry „Pewniaki” i „Do powtórki”, aby zobaczyć więcej zagadnień.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 px-4 py-2 bg-amber text-on-accent rounded-lg font-mono text-sm font-bold hover:brightness-110 transition-all cursor-pointer"
          >
            Resetuj filtry
          </button>
        </div>
      )}

      {questions.length > 0 && mode === 'flashcards' && (
        <Flashcards key={sessionKey} questions={questions} onMastered={learning.mastered} onReview={learning.review} />
      )}

      {questions.length > 0 && mode === 'quiz' && !quizFinished && (
        <Quiz
          key={sessionKey}
          questions={questions}
          onAnswer={(q, correct) => learning.answer(q.id, correct)}
          onFinish={() => setQuizFinished(true)}
        />
      )}

      {mode === 'quiz' && quizFinished && (
        <QuizSummary
          score={learning.score}
          bestStreak={learning.bestStreak}
          reviewCount={progress.reviewIds.length}
          onRestart={() => {
            learning.resetScore();
            restartSession();
          }}
          onReviewOnly={enableReviewOnly}
          onFlashcards={() => setMode('flashcards')}
        />
      )}

      {mode === 'browse' && <QuestionBrowser questions={questions} progress={progress} />}
      </div>

      <div className="mt-12">
        <Footer />
      </div>
    </div>
  );
}
