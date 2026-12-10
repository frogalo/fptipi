import p1501Spis from '@/assets/projekt/p15_01_spis.webp';
import p1502Teoria from '@/assets/projekt/p15_02_teoria.webp';
import p1503Trasa from '@/assets/projekt/p15_03_trasa.webp';
import p1504Dyspersja from '@/assets/projekt/p15_04_dyspersja.webp';
import p1505Czulosc from '@/assets/projekt/p15_05_czulosc.webp';
import p1506WykresTab from '@/assets/projekt/p15_06_wykres_tab.webp';
import p1507WnioskiBib from '@/assets/projekt/p15_07_wnioski_bib.webp';
import type { PdfAnnotatedSlice } from './data';

export interface OfficialGuidelineSection {
  num: string;
  title: string;
  note: string;
}

export interface FormalRule {
  label: string;
  value: string;
}

export interface GradingRemarkChip {
  quote: string;
  targetSliceId: string;
  shortNote: string;
}

export const OFFICIAL_SECTIONS: OfficialGuidelineSection[] = [
  { num: '1', title: 'Treść projektu', note: 'Przekopiowana w całości z przesłanego dokumentu.' },
  { num: '2', title: 'Część teoretyczna', note: 'Wyłącznie zjawiska występujące w łączu (własnymi słowami) + wzory z podręcznika bez zmiany symboli.' },
  { num: '3', title: 'Wyznaczenie i uzasadnienie trasy', note: 'Zasady prowadzenia sieci, topologia, punkty skrajne w centrum (rynek/kościół), mapa i długość z dokładnością do 1 km.' },
  { num: '4', title: 'Obliczenia i omówienie łącza', note: 'Pełne wyliczenia oraz przedstawienie zaprojektowanego toru transmisyjnego.' },
  { num: '5', title: 'Wpływ parametrów na działanie łącza', note: 'Analiza parametrów z kart katalogowych i tabeli zadania.' },
  { num: '6', title: 'Porównanie ze stosowanymi łączami', note: 'Komentarz do parametrów narzuconych odgórnie (zgodność z obecnymi sieciami), tabele i wykresy.' },
  { num: '7', title: 'Podsumowanie i wnioski końcowe', note: 'Synteza wyników obliczeń i doboru elementów.' },
  { num: '8', title: 'Bibliografia z odnośnikami', note: 'Spis źródeł spójny z odwołaniami [x] w tekście.' },
];

export const FORMAL_RULES: FormalRule[] = [
  { label: 'Format plików', value: 'Dwa formaty: źródłowy (np. .docx / .tex) oraz .pdf.' },
  { label: 'Nazewnictwo', value: 'IMIĘ_NAZWISKO.pdf oraz IMIĘ_NAZWISKO.docx.' },
  { label: 'Załącznik obliczeń', value: 'Obowiązkowy plik (np. .xlsx) lub skan szczegółowych obliczeń z komentarzami.' },
  { label: 'Termin oddania', value: 'Spóźnienie do 1 tyg. → mnożnik 0,5 (maks. 10 pkt); później brak oceny i brak dopuszczenia do egzaminu.' },
  { label: 'Symbole i wzory', value: 'Przepisać z podręcznika bez zmiany oznaczeń w całym dokumencie.' },
  { label: 'Odbiór tematu', value: 'Po otrzymaniu tematu sprawdzić plik i potwierdzić mailem zwrotnym.' },
];

export const PDF15_GRADING_REMARKS: GradingRemarkChip[] = [
  { quote: 'teoria niepełna', targetSliceId: 'p2', shortNote: 'brak okien tłumienia, topologii i mechanizmów' },
  { quote: 'Uzasadnienia', targetSliceId: 'p3', shortNote: 'brak wariantów trasy, topologii i konkretnych wniosków' },
  { quote: 'Edycja', targetSliceId: 'p1', shortNote: 'podwójny nr 1, identyczne tytuły rozdz. 4 i 5, błędy w tabeli' },
  { quote: '?? × ?? ??', targetSliceId: 'p4', shortNote: 'mieszanie × / ∙ / ==, brak jednostek i błąd ps vs ps/nm' },
  { quote: 'Współ. Dysp.', targetSliceId: 'p4', shortNote: 'niespójność D_DCF (−38 jako „pesymistyczne”) i brak 7,3 dB' },
  { quote: 'Brak odnośników literaturowych', targetSliceId: 'p7', shortNote: 'pomylone numery [3]–[12] i brak źródeł przy mapie' },
];

export const PDF15_SLICES: PdfAnnotatedSlice[] = [
  {
    id: 'p1',
    shortLabel: '1 · Spis treści (Edycja)',
    pdfTag: 'Uwaga: Edycja',
    pageLabel: 'str. 2',
    title: 'Spis treści — błędy numeracji i struktury',
    oneLiner: 'Zdublowane numery rozdziałów oraz identyczne tytuły działów 4 i 5.',
    image: p1501Spis,
    width: 992,
    height: 1400,
    alt: 'Fragment strony 2 projektu 15/20 pkt: spis treści z błędami numeracji i powtórzonym tytułem rozdziału 4 i 5',
    tooltips: [
      {
        id: 'c1-dup1',
        kind: 'pitfall',
        xPct: 48,
        yPct: 12,
        title: 'Edycja: podwójny numer 1',
        summary: 'Spis treści otrzymał numer 1, a zaraz pod nim widnieje „1. Treść projektu”. Spis treści nie powinien być numerowanym rozdziałem.',
      },
      {
        id: 'c1-theory-gap',
        kind: 'pitfall',
        xPct: 62,
        yPct: 36,
        title: 'Teoria niepełna: brak topologii, typów sieci i okien',
        summary: 'W spisie pominięto podrozdziały o topologiach sieci, typach sieci oraz oknach transmisyjnych, a wzory nie są wydzielone jako osobna sekcja (wytyczne pkt 2b).',
      },
      {
        id: 'c1-dup45',
        kind: 'pitfall',
        xPct: 68,
        yPct: 71,
        title: 'Edycja: rozdziały 4 i 5 mają identyczny tytuł',
        summary: 'Rozdział 4 (obliczenia) nosi tytuł „Omówienie wpływu parametrów na działanie łącza” — taki sam jak rozdział 5 na dole strony.',
      },
    ],
  },
  {
    id: 'p2',
    shortLabel: '2 · Część teoretyczna',
    pdfTag: 'Uwaga: teoria niepełna',
    pageLabel: 'str. 5',
    title: 'Część teoretyczna — skróty i uszkodzone odwołania',
    oneLiner: 'Zbyt ogólny opis propagacji i tłumienia oraz rozjechane odwołanie do rysunku.',
    image: p1502Teoria,
    width: 992,
    height: 1210,
    alt: 'Fragment strony 5 projektu 15/20 pkt: wstęp teoretyczny z niepełnym opisem zjawisk i uszkodzonym odwołaniem do Rysunku 2',
    tooltips: [
      {
        id: 'c2-theory',
        kind: 'pitfall',
        xPct: 76,
        yPct: 22,
        title: 'Teoria niepełna (mechanizmy i okna)',
        summary: 'W rozdziale teoretycznym zabrakło omówienia absorpcji, rozpraszania Rayleigha, trzech okien transmisyjnych (850 / 1300 / 1550 nm) oraz podziału dyspersji chromatycznej na materiałową i falowodową.',
      },
      {
        id: 'c2-ref-broken',
        kind: 'pitfall',
        xPct: 78,
        yPct: 79,
        title: 'Edycja: uszkodzone odwołanie do Rysunku 2',
        summary: 'W nawiasie wklejono cały podpis wraz z powtórzonym numerem („Rysunek 2 Przedstawienie… Rysunek 2”), a w akapicie wyżej błędnie wskazano Rysunek 2 zamiast Rysunku 1.',
      },
    ],
  },
  {
    id: 'p3',
    shortLabel: '3 · Trasa i uzasadnienie',
    pdfTag: 'Uwaga: Uzasadnienia',
    pageLabel: 'str. 11',
    title: 'Mapa trasy i jej uzasadnienie',
    oneLiner: 'Pojedyncza trasa bez analizy wariantów, bez źródła mapy i bez opisu topologii.',
    image: p1503Trasa,
    width: 992,
    height: 1400,
    alt: 'Fragment strony 11 projektu 15/20 pkt: mapa trasy bez źródła oraz krótkie uzasadnienie w pkt 3.4',
    tooltips: [
      {
        id: 'c3-map-src',
        kind: 'pitfall',
        xPct: 68,
        yPct: 72,
        title: 'Brak odnośnika literaturowego przy mapie',
        summary: 'Podpis „Rysunek 3 Wyznaczona trasa” nie podaje źródła mapy [x].',
      },
      {
        id: 'c3-justify',
        kind: 'pitfall',
        xPct: 76,
        yPct: 86,
        title: 'Uzasadnienia: brak wariantów, topologii i punktów skrajnych',
        summary: 'Wytyczne (pkt 3) wymagają opisania zasad prowadzenia sieci, topologii łącza oraz konkretnych punktów skrajnych (np. rynek/kościół). Brak też porównania odrzuconych wariantów trasy.',
      },
    ],
  },
  {
    id: 'p4',
    shortLabel: '4 · Dyspersja i zapis',
    pdfTag: 'Uwagi: ?? × ?? ?? · Współ. Dysp.',
    pageLabel: 'str. 13',
    title: 'Obliczenia dyspersji i zapis wzorów',
    oneLiner: 'Mieszanie symboli mnożenia, błąd jednostek (ps zamiast ps/nm) i niespójny opis DCF38.',
    image: p1504Dyspersja,
    width: 992,
    height: 1390,
    alt: 'Fragment strony 13 projektu 15/20 pkt: obliczenia dyspersji ze znakiem ×, błędem jednostek oraz niespójnym opisem współczynnika DCF',
    tooltips: [
      {
        id: 'c4-times',
        kind: 'pitfall',
        xPct: 68,
        yPct: 41,
        title: '?? × ?? ??: zapis mnożenia i błąd jednostek',
        summary: 'Zapis d_τ = D_C × dλ × L = 10·1·104 = 1040 ps/nm łączy iloczyn wektorowy (×), zmienione symbole z podręcznika oraz błędną jednostkę (po przemnożeniu przez dλ = 1 nm wychodzi [ps], a nie [ps/nm]).',
      },
      {
        id: 'c4-disp',
        kind: 'pitfall',
        xPct: 72,
        yPct: 85,
        title: 'Współ. Dysp.: niespójny opis −38 i brak obliczenia 7,3 dB',
        summary: 'Współczynnik D_DCF = −38 ps/(nm·km) nazwano „pesymistycznym”, choć zakres karty DCF38 to −30 do −49 (wartością pesymistyczną byłoby −30). Brakuje też kroku wyliczenia tłumienia odcinka 27,36 km (7,3 dB na str. 16).',
      },
      {
        id: 'c4-ref9',
        kind: 'pitfall',
        xPct: 82,
        yPct: 96,
        title: 'Błędny numer odnośnika [9]',
        summary: 'W tekście kartę DCF38 zacytowano jako [9], mimo że pod [9] w bibliografii znajduje się spawarka Fujikura (karta DCF38 to [4]).',
      },
    ],
  },
  {
    id: 'p5',
    shortLabel: '5 · Czułość odbiornika',
    pdfTag: 'Uwagi: ?? × ?? ?? · Edycja',
    pageLabel: 'str. 14',
    title: 'Obliczenia czułości odbiornika PR',
    oneLiner: 'Podwójny znak równości, mieszane znaki mnożenia i brak jednostki w wyniku.',
    image: p1505Czulosc,
    width: 992,
    height: 1300,
    alt: 'Fragment strony 14 projektu 15/20 pkt: wzór na czułość odbiornika PR ze znakami ×, == oraz bez jednostki dBm przy wyniku',
    tooltips: [
      {
        id: 'c5-syntax',
        kind: 'pitfall',
        xPct: 54,
        yPct: 82,
        title: '?? × ?? ?? i Edycja: zapis wzoru na PR',
        summary: 'W jednym równaniu połączono „×”, „∙” oraz podwójny znak „==”, a ponadto brakuje jednostek w liczniku i jednostki [dBm] przy wyniku końcowym (−35,9092).',
      },
      {
        id: 'c5-n0',
        kind: 'docs',
        xPct: 78,
        yPct: 68,
        title: 'Uzasadnienia: dobór n0 i sprawności',
        summary: 'W rozdz. 5.1 (str. 18) opis wpływu sprawności zawiera błędne proporcje (spadek 50% → 20% wymaga 2,5× większej mocy, nie +50%; wzrost 50% → 100% obniża moc o 50%, nie o 90%).',
      },
    ],
  },
  {
    id: 'p6',
    shortLabel: '6 · Wykres i tabela (Edycja)',
    pdfTag: 'Uwaga: Edycja',
    pageLabel: 'str. 20',
    title: 'Wykres i tabela zbiorcza — niespójność danych',
    oneLiner: 'Wykres jest dobrym dodatkiem, ale zawiera błędy w legendzie, a tabela nie zgadza się z rozdz. 4.',
    image: p1506WykresTab,
    width: 992,
    height: 1370,
    alt: 'Fragment strony 20 projektu 15/20 pkt: Wykres 1 z legendą FDCF 20 Gbit/s oraz Tabela 4 z rozbieżnymi wartościami strat',
    tooltips: [
      {
        id: 'c6-legend',
        kind: 'pitfall',
        xPct: 68,
        yPct: 41,
        title: 'Edycja: błąd w legendzie i literówka w podpisie',
        summary: 'Legenda wykresu podaje „FDCF 20 Gbit/s” zamiast 10 Gbit/s, a podpis zawiera literówkę „oprcacowanie własne”.',
      },
      {
        id: 'c6-mismatch',
        kind: 'pitfall',
        xPct: 76,
        yPct: 79,
        title: 'Edycja: rozbieżność Tabeli 4 z obliczeniami z rozdz. 4',
        summary: 'Tabela 4 podaje straty połączeń 1 i 2 dB oraz tłumienie DCF 4,0 dB (wyniki 3,49–13,49 dBm), podczas gdy w rozdz. 4 wyliczono 2,2 i 3,2 dB oraz 7,3 dB (4,69–16,54 dBm).',
      },
    ],
  },
  {
    id: 'p7',
    shortLabel: '7 · Bibliografia i odnośniki',
    pdfTag: 'Uwaga: Brak odnośników',
    pageLabel: 'str. 23',
    title: 'Bibliografia — rozjechana numeracja cytowań',
    oneLiner: 'Lista źródeł istnieje, ale numery w nawiasach [x] w tekście nie odpowiadają pozycjom z listy.',
    image: p1507WnioskiBib,
    width: 992,
    height: 1330,
    alt: 'Fragment strony 23 zanonimizowanego projektu 15/20 pkt: spis literatury z przesuniętą numeracją względem odwołań w tekście',
    tooltips: [
      {
        id: 'c7-shifted',
        kind: 'pitfall',
        xPct: 78,
        yPct: 36,
        title: 'Brak spójnych odnośników literaturowych',
        summary: 'Numery w tekście są przesunięte względem listy: np. podręcznik [5] cytowano jako [3], artykuły [6]–[7] jako [4]–[5], a kartę ALTOS [12] jako [6].',
      },
      {
        id: 'c7-conclusions',
        kind: 'docs',
        xPct: 76,
        yPct: 76,
        title: 'Wnioski (str. 22) bez konkretnych liczb',
        summary: 'Rozdział 7 ma wyłącznie charakter ogólny — brakuje podsumowania liczbowego dobranych mocy, porównania FDCF vs DCF oraz wskazania rekomendowanej konfiguracji.',
      },
    ],
  },
];
