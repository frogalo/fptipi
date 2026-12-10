# FPTiTI - Fizyczne Podstawy Technologii i Teleinformatyki

Materiały egzaminacyjne i wizualizacje fizyczne na podstawie podręcznika A. Szymańskiej (luty 2026). Projekt zawiera wzorcowe odpowiedzi na 28 pytań egzaminacyjnych, ściągę powtórkową, zadania obliczeniowe z rozwiązaniami krok po kroku oraz interaktywne wizualizacje fizyki półprzewodników, techniki światłowodowej i fal elektromagnetycznych.

Od semestru 2027 dołączono dwa moduły uzupełniające (M1: „Łącza światłowodowe – tłumienie i dyspersja”, M2: „Łącza światłowodowe – budżet mocy”). Podręcznik się nie zmienił; treści z modułów są na stronie oznaczone fioletowym znacznikiem **„od 2027”** (komponent `src/components/New2027.tsx`), a ich zadania z rozwiązaniami są na stronie `/zadania/4`.

## Instalacja i uruchomienie

Wymagania:
- Node.js 20.19+ (zalecany 22 — tak jak w CI)
- npm (menedżer pakietów)

### Krok 1: Klonowanie repozytorium
```bash
git clone https://github.com/frogalo/fptipi.git
cd Fizyka
```

### Krok 2: Instalacja zależności
```bash
npm install
```

### Krok 3: Uruchomienie serwera deweloperskiego
```bash
npm run dev
```
Aplikacja zostanie uruchomiona lokalnie pod adresem: `http://localhost:5173/` (lub innym wskazanym w konsoli).

### Krok 4: Budowanie wersji produkcyjnej
```bash
npm run build
```
Zbudowane pliki trafią do katalogu `dist/` w głównym folderze projektu.

### Testy i kontrola typów
```bash
npm run typecheck   # TypeScript (tsc --noEmit)
npm test            # testy jednostkowe i komponentów (Vitest + Testing Library)
npm run check       # typecheck + testy + build — to samo, co uruchamia CI
```

---

## Forum (Supabase)

Forum porad działa również **bez bazy danych** — wpisy zapisują się wtedy tylko w `localStorage` przeglądarki.
Aby włączyć wspólne forum:

1. Utwórz projekt w [Supabase](https://supabase.com) i skopiuj `.env.example` do `.env.local`, uzupełniając
   `VITE_SUPABASE_URL` oraz `VITE_SUPABASE_PUBLISHABLE_KEY` (klucz publiczny / anon).
2. W **Supabase → SQL Editor** uruchom kolejno pliki z katalogu [`supabase/migrations`](supabase/migrations):
   - `001_forum_schema.sql` — tabele `exam_tips` i `exam_tip_comments`,
   - `002_forum_security.sql` — polityki RLS, limity długości, funkcje `adjust_*_likes` i widok z liczbą komentarzy.
3. W ustawieniach repozytorium GitHub (Settings → Secrets → Actions) dodaj te same dwie zmienne jako sekrety
   `VITE_SUPABASE_URL` i `VITE_SUPABASE_PUBLISHABLE_KEY`.

Bezpieczeństwo: klucz publiczny trafia do przeglądarki, więc ochrona opiera się wyłącznie na RLS.
Anonimowy użytkownik może tylko czytać i dodawać wpisy; polubienia zmieniają się wyłącznie o ±1 przez RPC,
a treść Markdown jest sanityzowana (DOMPurify) przed wyświetleniem.

---

## Struktura projektu

Projekt został zbudowany przy użyciu **React 19**, **Vite 8**, **TypeScript 7** oraz **Tailwind CSS 4**; testy: **Vitest** + **Testing Library**. Poniżej opisano strukturę katalogów i przeznaczenie najważniejszych plików:

```text
Fizyka/
├── dist/                   # Zbudowane pliki produkcyjne (generowane automatycznie)
├── node_modules/           # Zależności projektu
├── src/                    # Folder źródłowy aplikacji
│   ├── assets/             # Statyczne zasoby (obrazy, wykresy z podręcznika)
│   ├── components/         # Globalne komponenty wielokrotnego użytku (np. FloatingNav, SearchOverlay, Footer, New2027)
│   ├── data/               # Folder z danymi (katalog `exams` z plikami JSON dla arkuszy)
│   ├── features/           # Moduły funkcjonalne specyficzne dla obszarów aplikacji
│   │   ├── egzaminy/       # Zadania egzaminacyjne; render/ = parser treści rozwiązań (listy, tabele, ramki)
│   │   ├── forum/          # Forum porad: api/ (Supabase + cache), hooks/, components/
│   │   ├── nauka/          # Fiszki i quiz: logika postępu (progress.ts), hook i komponenty trybów
│   │   └── wizualizacje/   # Moduły wizualizacyjne (np. równania Maxwella)
│   ├── hooks/              # Własne hooki Reacta (np. usePageSections)
│   ├── lib/                # Klient Supabase, bezpieczny renderer Markdown, indeks wyszukiwarki
│   ├── pages/              # Widoki stron aplikacji
│   │   ├── teoria/         # Odpowiedzi podzielone tematycznie; sciaga/ = bloki ściągi powtórkowej
│   │   ├── wizualizacje/   # Interaktywne ekrany wizualizacyjne i symulatory
│   │   ├── zadania/        # Zadania obliczeniowe podzielone na części
│   │   ├── Egzaminy.tsx    # Ekran główny bazy egzaminacyjnej
│   │   └── Home.tsx        # Strona główna ze spisem treści
│   ├── router/             # Konfiguracja tras React Router (routes.tsx)
│   ├── styles/             # Globalne pliki stylów (globals.css)
│   ├── App.tsx             # Główny komponent wejściowy aplikacji
│   ├── main.tsx            # Inicjalizacja Reacta i renderowanie aplikacji
│   └── vite-env.d.ts       # Deklaracje typów Vite
├── index.html              # Główny plik HTML (entry point)
├── package.json            # Konfiguracja skryptów i zależności NPM
├── supabase/migrations/    # Skrypty SQL bazy forum (uruchamiane ręcznie w Supabase)
├── tsconfig.json           # Konfiguracja TypeScript
└── vite.config.ts          # Konfiguracja Vite i Vitest (motyw Tailwind v4 jest w src/styles/globals.css)
```

---

## Udział w projekcie

Znalazłeś błąd w odpowiedziach lub zadaniach obliczeniowych? Chcesz dodać nowe rozwiązania egzaminów?

Możesz zgłosić błąd na dwa sposoby:
1. **Utwórz zgłoszenie błędu (Issue)** bezpośrednio w repozytorium GitHub [frogalo/fptipi](https://github.com/frogalo/fptipi) — jest to najszybsza i najwygodniejsza metoda, jeśli nie chcesz samodzielnie modyfikować kodu.
2. **Prześlij Pull Request**:
   - Sklonuj repozytorium.
   - Wprowadź poprawki w kodzie lub plikach danych.
   - Utwórz **Pull Request** na GitHubie do repozytorium [frogalo/fptipi](https://github.com/frogalo/fptipi).

---

## Licencja

Projekt jest udostępniany na warunkach licencji [MIT](LICENSE).

