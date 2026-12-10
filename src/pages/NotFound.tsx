import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Footer from '@/components/Footer';

const SECTIONS = [
  { to: '/', title: 'Strona główna', desc: 'Spis 28 pytań egzaminacyjnych i wszystkich działów kursu.' },
  { to: '/nauka', title: 'Fiszki i test ABCD', desc: 'Powtórki z 28 pytań w trybie fiszek, quizu i przeglądarki.' },
  { to: '/teoria/sciaga', title: 'Ściąga egzaminacyjna', desc: 'Szybkie podsumowanie wzorów i kluczowych definicji.' },
  { to: '/teoria/fala-propagacja', title: 'Teoria · rozdziały 1–5', desc: 'Pełne opracowania odpowiedzi według podręcznika.' },
  { to: '/egzaminy', title: 'Arkusze egzaminacyjne', desc: 'Zadania z lat ubiegłych z rozwiązaniami krok po kroku.' },
  { to: '/zadania/1', title: 'Zadania obliczeniowe', desc: 'Zestawy rachunkowe (rozdz. 3–5 oraz moduły 1–2).' },
  { to: '/wizualizacje/fale_em', title: 'Wizualizacje fizyczne', desc: 'Interaktywne wykresy fal EM, światłowodów, półprzewodników i nośników.' },
  { to: '/forum', title: 'Forum porad', desc: 'Wskazówki egzaminacyjne i komentarze studentów.' },
];

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <div className="max-w-[880px] mx-auto px-4 pt-6 pb-16">
      <header className="page-header">
        <div className="font-mono text-[14px] uppercase tracking-[0.14em] text-amber font-bold mb-2">
          Błąd 404
        </div>
        <h1 className="page-title">Nie znaleziono strony</h1>
        <p className="page-lede">
          Adres <code className="font-mono text-txt bg-panel border border-line rounded px-1.5 py-0.5 text-[15px]">{pathname}</code> nie istnieje albo został przeniesiony. Wybierz jeden z działów poniżej, aby wrócić do materiałów FPTiTI.
        </p>
        <div className="mt-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-[15px] font-bold bg-amber text-on-accent px-4 py-2.5 rounded-xl no-underline hover:brightness-110 transition-all"
          >
            ← Wróć na stronę główną
          </Link>
        </div>
      </header>

      <section aria-label="Dostępne działy">
        <h2 className="section-title mb-4">Dostępne działy</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SECTIONS.map((s) => (
            <Link
              key={s.to}
              to={s.to}
              className="group block rounded-xl border border-line bg-panel hover:bg-panel2 hover:border-amber/60 p-4 no-underline transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-serif font-semibold text-[18px] text-txt group-hover:text-amber transition-colors">
                  {s.title}
                </span>
                <span className="font-mono text-amber" aria-hidden="true">→</span>
              </div>
              <p className="text-[15px] text-muted m-0 leading-relaxed">{s.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
