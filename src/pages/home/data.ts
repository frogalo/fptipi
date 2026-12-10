/** Dane strony głównej: lista arkuszy, moduły teorii, zadania i skróty. */
// Dynamiczny import dostępnych arkuszy egzaminacyjnych
const examModules = import.meta.glob('@/data/exams/*.json');
const termNames: Record<string, string> = {
  'Z1': 'Zima 1',
  'Z2': 'Zima 2',
  'L1': 'Lato 1',
  'L2': 'Lato 2',
  'Wrzesien': 'Wrzesień'
};
const termOrder: Record<string, number> = { 'Z1': 1, 'Z2': 2, 'L1': 3, 'L2': 4, 'Wrzesien': 5 };

const availableExams = Object.keys(examModules).map((path) => {
  const match = path.match(/\/(\d+)_([A-Za-z0-9]+)_([A-Za-z0-9]+)\.json$/);
  if (match) {
    const year = parseInt(match[1]);
    const term = match[2];
    const group = match[3];
    return {
      year,
      term,
      group,
      termName: termNames[term] || term
    };
  }
  return null;
}).filter(Boolean) as { year: number; term: string; group: string; termName: string }[];

// Sortowanie: Rok malejąco, termin rosnąco, grupa rosnąco
availableExams.sort((a, b) => {
  if (b.year !== a.year) return b.year - a.year;
  const orderA = termOrder[a.term] || 99;
  const orderB = termOrder[b.term] || 99;
  if (orderA !== orderB) return orderA - orderB;
  return a.group.localeCompare(b.group);
});

// Grupowanie arkuszy wg roczników
export const examsByYear = availableExams.reduce((acc, exam) => {
  if (!acc[exam.year]) acc[exam.year] = [];
  acc[exam.year].push(exam);
  return acc;
}, {} as Record<number, typeof availableExams>);

export const sortedYears = Object.keys(examsByYear).map(Number).sort((a, b) => b - a);

export interface TheoryPart {
  id: string;
  badge: string;
  partNum: string;
  route: string;
  title: string;
  desc: string;
  range: string;
  connectedTask?: {
    route: string;
    label: string;
  };
  connectedViz?: {
    route: string;
    label: string;
  };
  questions: { num: number; id: string; title: string }[];
}

export const THEORY_MODULES: TheoryPart[] = [
  {
    id: "cz1",
    badge: "cz. 1",
    partNum: "Część 1",
    route: "/teoria/fala-propagacja",
    title: "Fala elektromagnetyczna i propagacja w przestrzeni",
    desc: "Równania Maxwella w postaci różniczkowej i całkowej, równania materiałowe, zjawiska falowe (odbicie, załamanie, dyfrakcja, interferencja) oraz wyznaczanie zasięgu anten.",
    range: "pytania 1–6",
    connectedTask: {
      route: "/zadania/1",
      label: "Zadania: Rozdział 3 (zad. 3.5.1–3.5.4)"
    },
    connectedViz: {
      route: "/wizualizacje/fale_em",
      label: "Wizualizacja: fale EM i horyzont radiowy"
    },
    questions: [
      { num: 1, id: "q1", title: "Równania Maxwella w postaci różniczkowej i całkowej oraz wnioski fizyczne, które z nich wynikają." },
      { num: 2, id: "q2", title: "Równania materiałowe i rodzaje ośrodków (dielektryki, przewodniki, ośrodki dyspersyjne)." },
      { num: 3, id: "q3", title: "Zjawiska falowe w propagacji: załamanie (prawo Snella), odbicie, dyfrakcja, interferencja." },
      { num: 4, id: "q4", title: "Fale powierzchniowe, troposferyczne i jonosferyczne — mechanizmy rozchodzenia się fal radiowych." },
      { num: 5, id: "q5", title: "Wpływ czynników atmosferycznych i zanieczyszczeń środowiska na propagację fali." },
      { num: 6, id: "q6", title: "Metody wyznaczania zasięgu anteny nadawczej i horyzont radiowy (model 4/3 R)." }
    ]
  },
  {
    id: "cz2",
    badge: "cz. 2",
    partNum: "Część 2",
    route: "/teoria/swiatlowody",
    title: "Transmisja światłowodowa i warunki brzegowe",
    desc: "Warunki brzegowe pola EM na granicy dielektryków, światłowody jedno- i wielomodowe, parametry tłumienia, dyspersja chromatyczna i modowa oraz budżet łącza.",
    range: "pytania 7–12",
    connectedTask: {
      route: "/zadania/2",
      label: "Zadania: Rozdział 4 (zad. 4.6.1–4.6.6)"
    },
    connectedViz: {
      route: "/wizualizacje/technika_swiatlowodowa",
      label: "Wizualizacja: dyspersja modowa we włóknach"
    },
    questions: [
      { num: 7, id: "q7", title: "Warunki propagacji we włóknach światłowodowych i warunki brzegowe pola elektromagnetycznego." },
      { num: 8, id: "q8", title: "Światłowody jedno- i wielomodowe: od czego zależy liczba modów, rodzaje modów i ich wzbudzanie." },
      { num: 9, id: "q9", title: "Tłumienie we włóknach światłowodowych (absorpcja, rozpraszanie Rayleigha, straty na zgięciach)." },
      { num: 10, id: "q10", title: "Dyspersja we włóknach światłowodowych (modowa, chromatyczna materiałowa i falowodowa, polaryzacyjna PMD)." },
      { num: 11, id: "q11", title: "Kompensacja dyspersji w łączach światłowodowych (włókna DCF, siatki Bragga FBG)." },
      { num: 12, id: "q12", title: "Budżet mocy łącza telekomunikacyjnego: omówienie wszystkich zmiennych i marginesu." }
    ]
  },
  {
    id: "cz3",
    badge: "cz. 3",
    partNum: "Część 3",
    route: "/teoria/modulacja",
    title: "Modulacja sygnałów i multipleksacja",
    desc: "Kryteria pomiaru jakości modulacji, wykres oczkowy, współczynniki BER i SNR, techniki multipleksacji TDM/FDM/WDM oraz zjawisko mieszania czterofalowego (FWM).",
    range: "pytania 13–15",
    connectedTask: {
      route: "/zadania/3",
      label: "Zadania: Rozdział 5 (zad. 5.5.1–5.5.5)"
    },
    questions: [
      { num: 13, id: "q13", title: "Wymień i opisz sposoby mierzenia jakości zastosowanej modulacji (BER, SNR/OSNR, wykres oczkowy, EVM)." },
      { num: 14, id: "q14", title: "Co to jest multipleksacja i jakie są jej zastosowania (TDM, FDM, WDM, DWDM)." },
      { num: 15, id: "q15", title: "Omów zjawisko mieszania czterofalowego (FWM) w łączach optycznych i metody jego ograniczania." }
    ]
  },
  {
    id: "cz4",
    badge: "cz. 4",
    partNum: "Część 4",
    route: "/teoria/polprzewodniki",
    title: "Fizyka półprzewodników i złącze p-n",
    desc: "Pasma energetyczne, nośniki samoistne i domieszkowane, rozkład Fermiego-Diraca, mechanizmy transportu (dryf i dyfuzja) oraz złącze p-n w stanie równowagi i polaryzacji.",
    range: "pytania 16–20",
    connectedViz: {
      route: "/wizualizacje/elementy_polprzewodnikowe",
      label: "Wizualizacja: pasma złącza p–n i tranzystor MOSFET"
    },
    questions: [
      { num: 16, id: "q16", title: "Półprzewodniki samoistne i domieszkowane (typu n i typu p): struktura pasmowa i domieszki." },
      { num: 17, id: "q17", title: "Koncentracja nośników ładunku w stanie równowagi termodynamicznej (poziom Fermiego)." },
      { num: 18, id: "q18", title: "Koncentracja nośników w stanie nierównowagi termodynamicznej (generacja, rekombinacja, quasi-poziomy Fermiego)." },
      { num: 19, id: "q19", title: "Transport nośników w półprzewodnikach: prąd unoszenia (dryf w polu elektrycznym) i prąd dyfuzji." },
      { num: 20, id: "q20", title: "Działanie złącza typu p–n: polaryzacja w kierunku zaporowym i w kierunku przewodzenia." }
    ]
  },
  {
    id: "cz5",
    badge: "cz. 5",
    partNum: "Część 5",
    route: "/teoria/pamieci-nosniki",
    title: "Pamięci półprzewodnikowe i nośniki danych",
    desc: "Parametry pamięci, tranzystory bipolarne (BJT) i polowe (MOSFET), komórki pamięci Flash oraz fizyka zapisu optycznego, magnetooptycznego i magnetycznego.",
    range: "pytania 21–28",
    connectedViz: {
      route: "/wizualizacje/nosniki_danych",
      label: "Wizualizacja: pamięci magnetyczne (HDD/GMR) i optyczne (CD-RW)"
    },
    questions: [
      { num: 21, id: "q21", title: "Wymień i opisz podstawowe parametry pamięci półprzewodnikowych (czas dostępu, gęstość, ulotność, cykle zapisu)." },
      { num: 22, id: "q22", title: "Omów budowę, charakterystyki i zasadę działania tranzystorów bipolarnych (BJT)." },
      { num: 23, id: "q23", title: "Omów budowę i zasadę działania tranzystorów polowych (JFET oraz MOSFET z kanałem indukowanym i wbudowanym)." },
      { num: 24, id: "q24", title: "Omów zasadę działania i parametry pamięci Flash (struktura komórki z pływającą bramką, architektura NAND vs NOR)." },
      { num: 25, id: "q25", title: "Omów jeden ze sposobów odtwarzania i zapisu informacji na dyskach optycznych (CD, DVD, nośniki fazowe CD-RW)." },
      { num: 26, id: "q26", title: "Omów jeden ze sposobów odtwarzania i zapisu informacji na dyskach magneto-optycznych (efekt Kerra, punkt Curie)." },
      { num: 27, id: "q27", title: "Omów zasadę zapisu i odczytu z dysków magnetycznych (HDD, głowice indukcyjne i cienkowarstwowe)." },
      { num: 28, id: "q28", title: "Omów zjawisko magnetorezystancji (AMR) i gigantycznej magnetorezystancji (GMR) w głowicach odczytu." }
    ]
  }
];

export const COMPUTATIONAL_TASKS = [
  {
    id: "zad1",
    badge: "zad. 1",
    route: "/zadania/1",
    title: "Rozdział 3 — Propagacja i zjawiska falowe",
    range: "zad. 3.5.1 – 3.5.4",
    desc: "Obliczenia wektora Poyntinga, parametrów fali płaskiej w dielektryku, kąta Brewstera, współczynników odbicia Fresnela oraz promienia I strefy Fresnela."
  },
  {
    id: "zad2",
    badge: "zad. 2",
    route: "/zadania/2",
    title: "Rozdział 4 — Technika światłowodowa",
    range: "zad. 4.6.1 – 4.6.6",
    desc: "Wyznaczanie apertury numerycznej (NA), znormalizowanej częstotliwości V, liczby modów prowadzonych, dyspersji chromatycznej i budżetu mocy łącza optycznego."
  },
  {
    id: "zad3",
    badge: "zad. 3",
    route: "/zadania/3",
    title: "Rozdział 5 — Modulacja i multipleksacja",
    range: "zad. 5.5.1 – 5.5.5",
    desc: "Wyznaczanie widma i pasma sygnału zmodulowanego AM/FM (reguła Carsona), głębokości modulacji, przepustowości Shannona oraz parametrów nieliniowości FWM."
  },
  {
    id: "zad4",
    badge: "zad. 4",
    route: "/zadania/4",
    title: "Moduły 1–2 — Tłumienie, dyspersja i budżet mocy",
    range: "11 zadań z modułów uzupełniających",
    desc: "Liczba modów a okno i średnica rdzenia, krzywa dyspersji LEAF, dobór DCF/DCM, iloczyn B₀L, odległość między wzmacniaczami EDFA i minimalne wzmocnienie.",
    isNew: true
  }
];


export const HUB_LINKS: { to: string; title: string; desc: string; action: string; anchor?: string; primary?: boolean; isNew?: boolean }[] = [
  {
    to: '/nauka',
    title: 'Fiszki i test ABCD',
    desc: 'Fiszki i test ABCD z pojęć i zadań, które wracają na egzaminach 2017–2026.',
    action: 'Zacznij powtórkę',
    primary: true,
  },
  {
    to: '/teoria/sciaga',
    anchor: 'sciaga',
    title: 'Ściąga egzaminacyjna',
    desc: 'Najważniejsze tezy każdego z 28 pytań zebrane na jednej stronie.',
    action: 'Otwórz ściągę',
  },
  {
    to: '/projekt',
    anchor: 'projekt',
    title: 'Pomoc przy projekcie',
    desc: 'Rozbiórka wzorcowego projektu łącza światłowodowego na sekcje, podpowiedzi, pułapki i sprawdzian obliczeń.',
    action: 'Otwórz poradnik',
    isNew: true,
  },
  {
    to: '/forum',
    title: 'Forum porad',
    desc: 'Sprawdzone taktyki, pułapki egzaminacyjne i dyskusja studentów.',
    action: 'Otwórz forum',
  },
];
