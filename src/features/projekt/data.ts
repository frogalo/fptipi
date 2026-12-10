import slice01Spis from '@/assets/projekt/slice_01_spis.webp';
import slice02TrescTabela from '@/assets/projekt/slice_02_tresc_tabela.webp';
import slice03TeoriaOkna from '@/assets/projekt/slice_03_teoria_okna.webp';
import slice04Wzory from '@/assets/projekt/slice_04_wzory.webp';
import slice05TrasaWarianty from '@/assets/projekt/slice_05_trasa_warianty.webp';
import slice06TrasaSchemat from '@/assets/projekt/slice_06_trasa_schemat.webp';
import slice07SpawyDcm from '@/assets/projekt/slice_07_spawy_dcm.webp';
import slice08PinMoce from '@/assets/projekt/slice_08_pin_moce.webp';
import slice09DoborLaserow from '@/assets/projekt/slice_09_dobor_laserow.webp';
import slice10Rzeczywistosc from '@/assets/projekt/slice_10_rzeczywistosc.webp';
import slice11Literatura from '@/assets/projekt/slice_11_literatura.webp';

export type TooltipKind = 'docs' | 'pitfall' | 'bonus' | 'approach';

export interface PdfHotspotTooltip {
  id: string;
  kind: TooltipKind;
  /** Pozycja kotwicy na wycinku PDF w procentach (0–100) */
  xPct: number;
  yPct: number;
  /** Neutralny, rzeczowy tytuł komentarza */
  title: string;
  /** Zwięzły opis (1–2 zdania) */
  summary: string;
  /** Opcjonalna rozwijana lista punktów */
  details?: string[];
  /** Opcjonalny link do teorii / zadania */
  relatedLink?: {
    to: string;
    label: string;
  };
}

export interface PdfAnnotatedSlice {
  /** ID zgodne z usePageSections (/^p\d+$/) */
  id: string;
  /** Krótka etykieta do spisu sekcji */
  shortLabel: string;
  /** Numeracja z PDF */
  pdfTag: string;
  /** Strona PDF */
  pageLabel: string;
  /** Nagłówek sekcji */
  title: string;
  /** Jednozdaniowy opis zawartości sekcji */
  oneLiner: string;
  /** Wycięty obrazek strony PDF */
  image: string;
  width: number;
  height: number;
  alt: string;
  /** Punkty na wycinku PDF połączone liniami z komentarzami */
  tooltips: PdfHotspotTooltip[];
}

export interface ChecklistItem {
  id: string;
  group: 'Dokumentacja' | 'Trasa i karty' | 'Obliczenia' | 'Wykresy i korekta';
  label: string;
}

export const TOOLTIP_META: Record<
  TooltipKind,
  {
    strokeVar: string;
    cardBorderClass: string;
    pinClass: string;
  }
> = {
  docs: {
    strokeVar: 'var(--color-amber)',
    cardBorderClass: 'border-amber/40 hover:border-amber',
    pinClass: 'bg-amber text-on-accent border-panel',
  },
  pitfall: {
    strokeVar: 'var(--color-red)',
    cardBorderClass: 'border-red/40 hover:border-red',
    pinClass: 'bg-red text-on-accent border-panel',
  },
  bonus: {
    strokeVar: 'var(--color-green)',
    cardBorderClass: 'border-green-dim/50 hover:border-green',
    pinClass: 'bg-green text-on-accent border-panel',
  },
  approach: {
    strokeVar: 'var(--color-blue)',
    cardBorderClass: 'border-blue/40 hover:border-blue',
    pinClass: 'bg-blue text-on-accent border-panel',
  },
};

export const QUICK_ORDER = [
  '1. Karty katalogowe i tabela danych',
  '2. Analiza wariantów trasy',
  '3. Schemat układu i arkusz obliczeń',
  '4. Dobór laserów i wykresy',
  '5. Część teoretyczna i wzory',
  '6. Porównanie z praktyką i korekta',
];

export const PDF_SLICES: PdfAnnotatedSlice[] = [
  {
    id: 'p1',
    shortLabel: '1 · Spis i struktura',
    pdfTag: 'Spis treści',
    pageLabel: 'str. 1',
    title: 'Strona tytułowa i spis treści',
    oneLiner: 'Układ rozdziałów, identyfikacja pracy oraz organizacja dokumentu.',
    image: slice01Spis,
    width: 952,
    height: 1148,
    alt: 'Fragment strony 1 wzorcowego PDF: tytuł, spis treści i 7 rozdziałów projektu',
    tooltips: [
      {
        id: 't-cover',
        kind: 'pitfall',
        xPct: 68,
        yPct: 10,
        title: 'Strona tytułowa',
        summary: 'Warto wydzielić osobną stronę tytułową z nazwą przedmiotu, tematem, numerem wariantu z tabeli, danymi autora oraz datą.',
      },
      {
        id: 't-docs-rich',
        kind: 'docs',
        xPct: 84,
        yPct: 48,
        title: 'Zakres i szczegółowość dokumentacji',
        summary: 'Obszerniejsza dokumentacja (ok. 14–18 stron) ułatwia ocenę toku rozumowania, źródeł danych i uzasadnień decyzji projektowych.',
        details: [
          'Część teoretyczna dobrana pod elementy występujące w projekcie.',
          'Dokumentacja wyboru trasy wraz z wariantami odrzuconymi i źródłami map.',
          'Schemat blokowy toru optycznego oraz zbiorcze zestawienie parametrów z 6 kart.',
          'Pełne podstawienia do wzorów, tabele wyników oraz wykresy z interpretacją.',
          'Porównanie założeń z rzeczywistymi łączami oraz bibliografia z cytowaniami.',
        ],
      },
      {
        id: 't-latex',
        kind: 'approach',
        xPct: 82,
        yPct: 86,
        title: 'Formatowanie i automatyczna numeracja',
        summary: 'Skład w LaTeX-u (np. Overleaf) lub Wordzie z użyciem stylów nagłówków zapewnia spójną numerację równań, tabel, rysunków i spisu treści.',
      },
    ],
  },
  {
    id: 'p2',
    shortLabel: '2 · Treść i tabela',
    pdfTag: 'Rozdz. 1',
    pageLabel: 'str. 2',
    title: 'Treść zadania i tabela danych',
    oneLiner: 'Wymagania projektowe oraz indywidualne parametry wejściowe.',
    image: slice02TrescTabela,
    width: 1012,
    height: 572,
    alt: 'Fragment strony 2 wzorcowego PDF: wymagania projektu oraz Tabela 1 z danymi Korycin–Grajewo',
    tooltips: [
      {
        id: 't-show-work',
        kind: 'approach',
        xPct: 84,
        yPct: 42,
        title: 'Pełny zapis obliczeń',
        summary: 'Treść zadania wymaga przedstawienia pełnych obliczeń czułości odbiornika PR wraz z uzasadnieniem sprawności η = 25% oraz liczby fotonów n0.',
      },
      {
        id: 't-no-charts',
        kind: 'pitfall',
        xPct: 84,
        yPct: 64,
        title: 'Wymagane wykresy wyników',
        summary: 'Polecenie wymaga prezentacji wyników w postaci tabel i wykresów z interpretacją — w tym PDF-ie zamieszczono wyłącznie tabele.',
      },
      {
        id: 't-postcode',
        kind: 'docs',
        xPct: 44,
        yPct: 87,
        title: 'Weryfikacja lokalizacji (kod pocztowy)',
        summary: 'Przy miejscowościach o powtarzających się nazwach należy sprawdzić kod pocztowy z tabeli danych (tu: 16–140), aby wyznaczyć właściwą trasę.',
      },
    ],
  },
  {
    id: 'p3',
    shortLabel: '3 · Teoria i okna',
    pdfTag: 'Rozdz. 2.1',
    pageLabel: 'str. 4',
    title: 'Część teoretyczna: tłumienie, okna i dyspersja',
    oneLiner: 'Wprowadzenie teoretyczne powiązane z parametrami projektowanego łącza.',
    image: slice03TeoriaOkna,
    width: 952,
    height: 904,
    alt: 'Fragment strony 4 wzorcowego PDF: podrozdział 2.1.4 Tłumienie i Rysunek 2 z oknami transmisyjnymi',
    tooltips: [
      {
        id: 't-windows-bonus',
        kind: 'bonus',
        xPct: 68,
        yPct: 35,
        title: 'Uzupełnienie części teoretycznej',
        summary: 'Opis warto rozszerzyć o warunek jednomodowości V < 2,405, piki absorpcyjne grupy OH⁻ (~1380 nm) oraz różnicę między II oknem (D ≈ 0) a III oknem (minimum tłumienia).',
        relatedLink: { to: '/teoria/swiatlowody#q9', label: 'Teoria: Tłumienie i dyspersja' },
      },
      {
        id: 't-circulator',
        kind: 'pitfall',
        xPct: 78,
        yPct: 72,
        title: 'Działanie cyrkulatora w module FBG',
        summary: 'Na str. 5 w opisie FBG zapisano „nie cofał się do odbiornika” zamiast „do nadajnika”. Cyrkulator kieruje falę odbitą z portu 2 na port 3 prowadzący do odbiornika.',
        relatedLink: { to: '/teoria/swiatlowody#q11', label: 'Teoria: Kompensacja dyspersji' },
      },
      {
        id: 't-krawcowy',
        kind: 'pitfall',
        xPct: 82,
        yPct: 95,
        title: 'Podpisy rysunków i źródła',
        summary: 'Każdy rysunek zapożyczony z materiałów powinien zawierać odwołanie do bibliografii [x] oraz przejść korektę językową (w przykładzie: „światłowodu krawcowego” zamiast „kwarcowego”).',
      },
    ],
  },
  {
    id: 'p4',
    shortLabel: '4 · Wzory i jednostki',
    pdfTag: 'Rozdz. 2.2',
    pageLabel: 'str. 5',
    title: 'Zestawienie wykorzystanych wzorów',
    oneLiner: 'Zależności matematyczne używane w obliczeniach budżetu mocy.',
    image: slice04Wzory,
    width: 952,
    height: 832,
    alt: 'Fragment strony 5 wzorcowego PDF: podrozdział 2.2 Wykorzystane wzory (1)–(3)',
    tooltips: [
      {
        id: 't-all-formulas',
        kind: 'docs',
        xPct: 80,
        yPct: 12,
        title: 'Kompletność zestawienia wzorów',
        summary: 'W rozdziale ze wzorami warto umieścić wszystkie zależności stosowane dalej, w tym wzór na całkowitą dyspersję D = LSMF·DSMF oraz liczbę spawów ns wraz z jednostkami.',
      },
      {
        id: 't-db-dbm',
        kind: 'approach',
        xPct: 80,
        yPct: 37,
        title: 'Spójność jednostek dB i dBm',
        summary: 'Straty (Pc, As, Azł, Pm) wyrażane są w [dB], natomiast poziomy mocy (PS, PR) w [dBm]. W bilansie mocy sumuje się wartości względne w dB i odejmuje od poziomu w dBm.',
        relatedLink: { to: '/teoria/swiatlowody#q12', label: 'Teoria: Budżet łącza i decybele' },
      },
      {
        id: 't-eta-missing',
        kind: 'pitfall',
        xPct: 82,
        yPct: 71,
        title: 'Sprawność η we wzorze na PR',
        summary: 'We wzorze (3) pominięto sprawność η, natomiast w obliczeniach na str. 11 pojawia się mnożnik 0,25 w mianowniku. Wzór warto zapisać jawnie jako 10·log10(n0·h·f·B0 / (η·10⁻³)).',
      },
    ],
  },
  {
    id: 'p5',
    shortLabel: '5 · Odrzucone trasy',
    pdfTag: 'Rozdz. 3.2',
    pageLabel: 'str. 8',
    title: 'Analiza trasy — warianty alternatywne',
    oneLiner: 'Porównanie rozpatrywanych przebiegów kabla oraz przyczyny ich odrzucenia.',
    image: slice05TrasaWarianty,
    width: 952,
    height: 1388,
    alt: 'Fragment strony 8 wzorcowego PDF: Rysunki 5, 6 i 7 z mapami odrzuconych wariantów trasy',
    tooltips: [
      {
        id: 't-existing-net',
        kind: 'bonus',
        xPct: 86,
        yPct: 19,
        title: 'Analiza istniejącej infrastruktury',
        summary: 'Uwzględnienie map istniejących sieci szerokopasmowych (np. SIDUSIS — internet.gov.pl lub portale wojewódzkie) pozwala rzetelnie ocenić zasadność ich wykorzystania.',
      },
      {
        id: 't-avoid-dw',
        kind: 'approach',
        xPct: 72,
        yPct: 56,
        title: 'Kryteria wyboru przebiegu trasy',
        summary: 'Preferowane są tory kolejowe (np. OpenRailwayMap), autostrady i drogi krajowe. W topologii punkt–punkt unika się dróg niższych kategorii oraz linii energetycznych ze względu na wyższą awaryjność.',
      },
      {
        id: 't-route-table',
        kind: 'docs',
        xPct: 84,
        yPct: 86,
        title: 'Zestawienie wariantów i czytelność map',
        summary: 'Zrzuty map warto przyciąć z zbędnych paneli interfejsu i uzupełnić tabelą porównawczą (wariant, typ infrastruktury, długość, decyzja).',
      },
    ],
  },
  {
    id: 'p6',
    shortLabel: '6 · Wybrana trasa i schemat',
    pdfTag: 'Rozdz. 3.2 + 4.1',
    pageLabel: 'str. 9',
    title: 'Wybrana trasa i schemat blokowy układu',
    oneLiner: 'Przyjęta długość światłowodu, klasyfikacja sieci oraz schemat toru transmisyjnego.',
    image: slice06TrasaSchemat,
    width: 952,
    height: 1392,
    alt: 'Fragment strony 9 wzorcowego PDF: Rysunek 8 (wybrana trasa 111 km), dane wejściowe i Rysunek 9 (schemat blokowy)',
    tooltips: [
      {
        id: 't-slack',
        kind: 'bonus',
        xPct: 74,
        yPct: 18,
        title: 'Zapas technologiczny kabla',
        summary: 'Przyjęcie długości z mapy (111 km → sieć RAN) warto uzupełnić komentarzem, że w praktyce dolicza się 5–10% zapasu kabla na ukształtowanie terenu, studzienki i wejścia do budynków.',
      },
      {
        id: 't-datasheet-table',
        kind: 'docs',
        xPct: 72,
        yPct: 57,
        title: 'Zbiorcze zestawienie kart katalogowych',
        summary: 'Parametry odczytane z wszystkich 6 kart katalogowych (element, model, wartość, Typical/Max, źródło) warto zebrać w jednej tabeli przed częścią obliczeniową.',
      },
      {
        id: 't-diagram-gold',
        kind: 'docs',
        xPct: 82,
        yPct: 90,
        title: 'Schemat blokowy toru optycznego',
        summary: 'Schemat jednoznacznie dokumentuje liczbę złącz w torze (tu: 3) oraz rozmieszczenie spawów i modułu kompensującego. Zalecany jest zapis wektorowy (np. draw.io, TikZ).',
      },
    ],
  },
  {
    id: 'p7',
    shortLabel: '7 · Spawy, złącza i DCM',
    pdfTag: 'Rozdz. 4.2.1–4.2.3',
    pageLabel: 'str. 10',
    title: 'Tłumienie włókna, połączeń i dobór modułu DCM',
    oneLiner: 'Wyznaczenie strat włókna SMF-28, strat połączeniowych oraz parametrów kompensacji.',
    image: slice07SpawyDcm,
    width: 952,
    height: 1376,
    alt: 'Fragment strony 10 wzorcowego PDF: obliczenia tłumienia SMF-28, spawów, złącz dla FBG i DCF oraz dobór DCM',
    tooltips: [
      {
        id: 't-typ-max',
        kind: 'approach',
        xPct: 78,
        yPct: 19,
        title: 'Wartości typowe (Typical) a maksymalne (Max)',
        summary: 'W opisie należy wskazać, czy przyjęto wartość typową (0,18 dB/km) czy maksymalną (0,20–0,22 dB/km) z karty SMF-28 oraz uzasadnić ten wybór.',
      },
      {
        id: 't-floor-trap',
        kind: 'pitfall',
        xPct: 68,
        yPct: 32,
        title: 'Wyznaczanie liczby spawów',
        summary: 'Wzór z podłogą ⌊L/Ls⌋ dla 111/15 daje poprawny wynik 7, jednak przy długości będącej wielokrotnością Ls (np. 120/15) zawyża liczbę o 1. Ogólną postacią jest ⌈L/Ls⌉ − 1.',
      },
      {
        id: 't-connectors-gold',
        kind: 'pitfall',
        xPct: 84,
        yPct: 54,
        title: 'Liczba złącz w modułach FBG i DCF',
        summary: 'Karta modułu FBG podaje tłumienie bez złącz (uwzględnia się 3 złącza), natomiast karta DCF obejmuje złącza wejściowe i wyjściowe (w Pc uwzględnia się 1 złącze).',
      },
      {
        id: 't-dcm-cascade',
        kind: 'bonus',
        xPct: 82,
        yPct: 79,
        title: 'Porównanie konfiguracji modułów DCM',
        summary: 'Uzasadnienie wyboru jednego modułu DCM-120 (9,3 dB) zamiast kaskady DCM-100 + DCM-20 (11,0 dB) dobrze dokumentuje optymalizację. Należy też poprawić drobne niespójności w tekście („SMF-26”, „3,7 dB”).',
        relatedLink: { to: '/zadania/4#t6', label: 'Zadanie: dobór modułu DCM' },
      },
    ],
  },
  {
    id: 'p8',
    shortLabel: '8 · Czułość PIN i PS',
    pdfTag: 'Rozdz. 4.2.4–4.2.5',
    pageLabel: 'str. 11',
    title: 'Czułość fotodiody PIN i minimalna moc lasera',
    oneLiner: 'Obliczenie PR dla 1, 5 i 10 Gb/s oraz wyznaczenie wymaganej mocy nadajnika.',
    image: slice08PinMoce,
    width: 952,
    height: 1232,
    alt: 'Fragment strony 11 wzorcowego PDF: obliczenia czułości odbiornika PIN (wzory 11–14) i Tabela 2',
    tooltips: [
      {
        id: 't-pin-why',
        kind: 'bonus',
        xPct: 80,
        yPct: 12,
        title: 'Uzasadnienie parametrów fotodiody PIN',
        summary: 'Uzasadnienie wartości η = 25% oraz n0 = 6000 fotonów/bit warto rozwinąć o odwołanie do właściwości detektora PIN:',
        details: [
          'n0 = 6000 fotonów/bit (Tabela 4.1 podręcznika): brak wzmocnienia lawinowego (w przeciwieństwie do APD: 125–500) i wpływ szumu termicznego odbiornika.',
          'Sprawność kwantowa η = 25% zwiększa wymaganą liczbę padających fotonów 4-krotnie (+6,02 dB).',
          'Częstotliwość f = 193,4 THz (kanał ITU C34 z karty lasera) daje wynik praktycznie tożsamy z f = c/1550 nm (różnica < 0,004 dB).',
        ],
        relatedLink: { to: '/teoria/swiatlowody#q12', label: 'Tabela 4.1 i wzór na PR' },
      },
      {
        id: 't-step-7-10',
        kind: 'approach',
        xPct: 76,
        yPct: 48,
        title: 'Weryfikacja przyrostów mocy względem B0',
        summary: 'Pięciokrotny wzrost przepływności (1 → 5 Gb/s) zwiększa PR i PS o 10·log10(5) ≈ +6,99 dB (5× w mW), a dziesięciokrotny (1 → 10 Gb/s) dokładnie o +10,00 dB (10× w mW).',
      },
      {
        id: 't-tight-swld',
        kind: 'bonus',
        xPct: 74,
        yPct: 92,
        title: 'Zapas mocy przy wartościach granicznych',
        summary: 'Dla 5 Gb/s z FBG wynik 9,43 mW jest bardzo bliski mocy lasera SWLD (10 mW, zapas +0,25 dB ponad Pm). Warto zaznaczyć, że dla wartości Max z kart lub Pm = 3 dB wymagany byłby już model NY55D-040.',
      },
    ],
  },
  {
    id: 'p9',
    shortLabel: '9 · Dobór laserów',
    pdfTag: 'Rozdz. 4.3',
    pageLabel: 'str. 12',
    title: 'Dobór laserów z kart katalogowych',
    oneLiner: 'Selekcja dostępnych źródeł pod kątem długości fali oraz minimalnej mocy wyjściowej.',
    image: slice09DoborLaserow,
    width: 952,
    height: 1016,
    alt: 'Fragment strony 12 wzorcowego PDF: Tabela 3, opis 3 opcji laserów oraz Tabele 4 i 5 doboru laserów',
    tooltips: [
      {
        id: 't-rounding',
        kind: 'pitfall',
        xPct: 72,
        yPct: 16,
        title: 'Spójność zaokrągleń i zapisu liczb',
        summary: 'Różnica między 6,85 mW (Tab. 3) a 6.86 mW (Tab. 5) wynika z pośredniego zaokrąglenia 8,359 → 8,36 dBm. W całym dokumencie należy zachować jednolitą precyzję i polskie przecinki dziesiętne.',
      },
      {
        id: 't-1310-trap',
        kind: 'pitfall',
        xPct: 82,
        yPct: 44,
        title: 'Dobór pasma pracy lasera (1550 nm)',
        summary: 'Model LD-1310P-BP pracuje w zakresie 1270–1330 nm (II okno), przez co nie spełnia założeń projektu dla III okna niezależnie od mocy wyjściowej.',
      },
      {
        id: 't-not-max-laser',
        kind: 'approach',
        xPct: 82,
        yPct: 86,
        title: 'Kryterium doboru mocy lasera',
        summary: 'Wybiera się najmniejszą wystarczającą moc powyżej PS,min, aby ograniczyć koszt, pobór mocy, ryzyko nasycenia odbiornika oraz zjawiska nieliniowe we włóknie.',
      },
    ],
  },
  {
    id: 'p10',
    shortLabel: '10 · Rzeczywistość i wnioski',
    pdfTag: 'Rozdz. 6 + 7',
    pageLabel: 'str. 13',
    title: 'Porównanie z rzeczywistymi łączami i wnioski',
    oneLiner: 'Ocena założeń projektowych na tle praktyki telekomunikacyjnej oraz podsumowanie wyników.',
    image: slice10Rzeczywistosc,
    width: 952,
    height: 1184,
    alt: 'Fragment strony 13 wzorcowego PDF: rozdział 6 (porównanie z rzeczywistymi łączami) i rozdział 7 (wnioski)',
    tooltips: [
      {
        id: 't-sbs-edfa',
        kind: 'bonus',
        xPct: 84,
        yPct: 22,
        title: 'Ograniczenia nieliniowe przy dużych mocach',
        summary: 'Moc 80 mW (+19 dBm) w pojedynczym kanale SMF-28 przekracza próg wymuszonego rozpraszania Brillouina (SBS, ok. 6–10 dBm). W praktyce stosuje się nadajniki kilku mW oraz wzmacniacze EDFA.',
        relatedLink: { to: '/teoria/modulacja#q15', label: 'Teoria: Zjawiska nieliniowe' },
      },
      {
        id: 't-0016-slip',
        kind: 'pitfall',
        xPct: 84,
        yPct: 37,
        title: 'Weryfikacja przeliczeń i porównanie z APD',
        summary: 'W tekście pojawił się drobny błąd dzielenia: 0,3 dB / 15 km = 0,02 dB/km (nie 0,016). Analizę można rozszerzyć o wpływ zmiany odbiornika z PIN na APD (−10,8 dB, czyli 12-krotnie niższa moc).',
      },
      {
        id: 't-strong-end',
        kind: 'docs',
        xPct: 82,
        yPct: 72,
        title: 'Formułowanie wniosków końcowych',
        summary: 'Podsumowanie powinno odnosić się do konkretnych wielkości: długości trasy, okna transmisyjnego, przewagi energetycznej FBG (3,6×) oraz dobranych modeli laserów dla wszystkich wariantów.',
      },
    ],
  },
  {
    id: 'p11',
    shortLabel: '11 · Literatura i arkusz',
    pdfTag: 'Literatura',
    pageLabel: 'str. 14',
    title: 'Literatura i arkusz obliczeniowy',
    oneLiner: 'Zestawienie źródeł katalogowych, dydaktycznych, mapowych oraz pliku z obliczeniami.',
    image: slice11Literatura,
    width: 1080,
    height: 1124,
    alt: 'Fragment strony 14 wzorcowego PDF: spis 18 pozycji literatury wraz z linkiem do Google Sheets',
    tooltips: [
      {
        id: 't-orphan-refs',
        kind: 'pitfall',
        xPct: 78,
        yPct: 58,
        title: 'Spójność cytowań w bibliografii',
        summary: 'Każda pozycja ze spisu literatury powinna być przywołana w treści dokumentu. W przykładzie pozycje [11]–[13] oraz [15]–[17] nie mają odwołań w tekście.',
      },
      {
        id: 't-sheets',
        kind: 'bonus',
        xPct: 84,
        yPct: 95,
        title: 'Załączenie arkusza obliczeniowego',
        summary: 'Dodanie linku do arkusza (Google Sheets / Excel z uprawnieniami do odczytu) ułatwia weryfikację formuł jako uzupełnienie pełnych obliczeń zawartych w PDF-ie.',
      },
    ],
  },
];

export const SUBMISSION_CHECKLIST: ChecklistItem[] = [
  { id: 'chk-cover', group: 'Dokumentacja', label: 'Strona tytułowa z numerem z tabeli, miejscowościami i danymi autora' },
  { id: 'chk-toc', group: 'Dokumentacja', label: 'Spis treści oraz spójna numeracja wzorów, tabel i rysunków ze źródłami' },
  { id: 'chk-units', group: 'Dokumentacja', label: 'Spójne jednostki (dB i dBm), zaokrąglenia oraz polskie przecinki dziesiętne' },
  { id: 'chk-routes', group: 'Trasa i karty', label: 'Opisane co najmniej 2–3 warianty trasy (również odrzucone) z czytelnymi mapami' },
  { id: 'chk-diagram', group: 'Trasa i karty', label: 'Schemat blokowy układu oraz zbiorcza tabela parametrów z 6 kart katalogowych' },
  { id: 'chk-1310', group: 'Trasa i karty', label: 'Odrzucenie lasera 1310 nm i wskazanie kolumny Typical lub Max dla tłumień' },
  { id: 'chk-splices', group: 'Obliczenia', label: 'Liczba spawów ⌈L/Ls⌉ − 1 oraz 3 złącza (FBG) i 1 złącze (DCF)' },
  { id: 'chk-pr', group: 'Obliczenia', label: 'Pełne podstawienia do wzoru na PR ze sprawnością η i uzasadnieniem n0 = 6000' },
  { id: 'chk-sanity', group: 'Obliczenia', label: 'Zweryfikowane przyrosty +6,99 dB (5×) i +10,00 dB (10×) względem 1 Gb/s' },
  { id: 'chk-charts', group: 'Wykresy i korekta', label: 'Wykresy wyników obliczeń wraz z opisem i interpretacją' },
  { id: 'chk-reality', group: 'Wykresy i korekta', label: 'Porównanie założeń z praktyką (η, brak EDFA, spawy, zjawiska nieliniowe)' },
  { id: 'chk-proof', group: 'Wykresy i korekta', label: 'Korekta językowa, kompletne cytowania [x] w tekście oraz dostępny link do arkusza' },
];

/** Parametry domyślne zgodne z przykładowym PDF-em (Korycin–Grajewo, Nr 54) */
export const PDF_EXAMPLE_PARAMS = {
  routeName: 'Korycin – Grajewo (przykład z PDF, Nr 54)',
  lengthKm: 111,
  alphaSmf: 0.18,
  dispersionSmf: 18,
  spliceEveryKm: 15,
  spliceLossDb: 0.3,
  connectorLossDb: 0.1,
  marginDb: 2,
  fbgLossDb: 3.5,
  fbgConnectors: 3,
  dcfLossDb: 9.3,
  dcfConnectors: 1,
  etaPercent: 25,
  photonsPerBit: 6000,
  freqThz: 193.4,
} as const;
