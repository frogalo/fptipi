export interface QuizQuestion {
  id: string;
  category: 'fale_em' | 'swiatlowody' | 'modulacja' | 'polprzewodniki' | 'pamieci' | 'zadania_wzory';
  categoryLabel: string;
  tier: 'tier1' | 'tier2';
  /** Pytanie z modułów uzupełniających (od semestru 2027). */
  isNew2027?: boolean;
  question: string;
  options: [string, string, string, string];
  correctIndex: number; // 0..3
  explanation: string;
  flashcardFront: string;
  flashcardBack: string[];
  tips: [string, string, string];
  tip?: string;
  relatedRoute?: string;
}

export const QUIZ_CATEGORIES = [
  { id: 'all', label: 'Wszystkie działy', code: 'ALL' },
  { id: 'fale_em', label: 'Fale i propagacja EM', code: 'EM' },
  { id: 'swiatlowody', label: 'Światłowody i budżet mocy', code: 'OPT' },
  { id: 'modulacja', label: 'Jakość modulacji i DWDM', code: 'MOD' },
  { id: 'polprzewodniki', label: 'Półprzewodniki (nośniki)', code: 'SEMI' },
  { id: 'pamieci', label: 'Tranzystory, CD i GMR', code: 'MEM' },
  { id: 'zadania_wzory', label: 'Zadania i wzory egzaminacyjne', code: 'MATH' }
] as const;

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // =========================================================================
  // 1. FALE I PROPAGACJA EM
  // =========================================================================
  {
    id: 'em-maxwell-1',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'I równanie Maxwella (prawo Faradaya) ma postać:',
    options: [
      '\\(\\nabla\\cdot\\vec{E} = -\\frac{\\partial\\vec{B}}{\\partial t}\\)',
      '\\(\\nabla\\times\\vec{E} = -\\frac{\\partial\\vec{B}}{\\partial t}\\)',
      '\\(\\nabla\\times\\vec{E} = +\\frac{\\partial\\vec{B}}{\\partial t}\\)',
      '\\(\\nabla\\times\\vec{B} = -\\frac{\\partial\\vec{E}}{\\partial t}\\)'
    ],
    correctIndex: 1,
    explanation: 'Zmienne w czasie pole magnetyczne wytwarza wirowe pole elektryczne (\\(\\vec{E}\\perp\\vec{B}\\)).',
    flashcardFront: 'I równanie Maxwella (Faraday):',
    flashcardBack: [
      '\\(\\nabla\\times\\vec{E} = -\\frac{\\partial\\vec{B}}{\\partial t}\\)',
      'Zmienne \\(\\vec{B}\\) wytwarza wirowe \\(\\vec{E}\\) (\\(\\vec{E}\\perp\\vec{B}\\)).'
    ],
    tips: [
      'Pole wirowe opisuje rotacja (\\(\\nabla\\times\\)).',
      'Przed pochodną \\(\\vec{B}\\) stoi znak minus.',
      'Zmiana indukcji \\(\\vec{B}\\) indukuje \\(\\vec{E}\\).'
    ],
    tip: '∇×E = -∂B/∂t.',
    relatedRoute: '/teoria/fala-propagacja#q1'
  },
  {
    id: 'em-maxwell-2',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Co jest źródłem pola \\(\\vec{B}\\) w II równaniu Maxwella?',
    options: [
      'Wyłącznie prąd przewodzenia',
      'Ładunki statyczne \\(\\rho\\)',
      'Prąd \\(\\vec{j}\\) oraz prąd przesunięcia',
      'Wyłącznie pole magnetostatyczne'
    ],
    correctIndex: 2,
    explanation: 'W \\(\\nabla\\times\\vec{B} = \\mu_0(\\vec{j} + \\varepsilon_0\\frac{\\partial\\vec{E}}{\\partial t})\\) pole \\(\\vec{B}\\) wytwarza prąd \\(\\vec{j}\\) (przewodzenia + unoszenia) oraz prąd przesunięcia.',
    flashcardFront: 'II równanie Maxwella (Ampère–Maxwell):',
    flashcardBack: [
      '\\(\\nabla\\times\\vec{B} = \\mu_0\\left(\\vec{j} + \\varepsilon_0\\frac{\\partial\\vec{E}}{\\partial t}\\right)\\)',
      'Źródła wirowego \\(\\vec{B}\\): prąd \\(\\vec{j}\\) (przewodzenia + unoszenia) i prąd przesunięcia.'
    ],
    tips: [
      'W równaniu stoją dwa składniki w nawiasie.',
      '\\(\\vec{j}\\) to prąd przewodzenia + unoszenia.',
      'Drugi człon (\\(\\varepsilon_0\\partial\\vec{E}/\\partial t\\)) to prąd przesunięcia.'
    ],
    tip: '∇×B = μ₀(j + ε₀ ∂E/∂t).',
    relatedRoute: '/teoria/fala-propagacja#q1'
  },
  {
    id: 'em-maxwell-3-4',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Co głoszą III (\\(\\nabla\\cdot\\vec{E}=\\rho/\\varepsilon_0\\)) i IV (\\(\\nabla\\cdot\\vec{B}=0\\)) równanie Maxwella?',
    options: [
      '\\(\\vec{E}\\) jest źródłowe, \\(\\vec{B}\\) bezźródłowe',
      '\\(\\vec{E}\\) jest bezźródłowe, \\(\\vec{B}\\) źródłowe',
      'Oba pola są bezźródłowe',
      'Oba pola są źródłowe'
    ],
    correctIndex: 0,
    explanation: 'Źródłem pola elektrycznego są ładunki elektryczne (\\(\\rho\\)); pole magnetyczne nie ma swobodnych ładunków i jego linie są zamknięte.',
    flashcardFront: 'III i IV równanie Maxwella (Gauss):',
    flashcardBack: [
      'III: \\(\\nabla\\cdot\\vec{E} = \\frac{\\rho}{\\varepsilon_0}\\) — pole źródłowe (ładunki).',
      'IV: \\(\\nabla\\cdot\\vec{B} = 0\\) — pole bezźródłowe (linie zamknięte).'
    ],
    tips: [
      'Niezerowa dywergencja = pole źródłowe.',
      'Zero po prawej stronie = brak monopoli magnetycznych.',
      'Linie pola \\(\\vec{B}\\) zawsze się zamykają.'
    ],
    tip: 'E źródłowe (ρ/ε₀), B bezźródłowe (0).',
    relatedRoute: '/teoria/fala-propagacja#q1'
  },
  {
    id: 'em-maxwell-conclusions',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Jakie są faza, prędkość w próżni i równanie ciągłości z równań Maxwella?',
    options: [
      'Faza \\(90^\\circ\\), \\(c=\\sqrt{\\varepsilon_0\\mu_0}\\), \\(\\nabla\\cdot\\vec{j}=0\\)',
      'Przeciwfaza, \\(c=1/(\\varepsilon_0\\mu_0)\\), \\(\\nabla\\times\\vec{j}=\\rho\\)',
      'Faza \\(90^\\circ\\), \\(c=1/\\sqrt{\\varepsilon_0\\mu_0}\\), \\(\\nabla\\cdot\\vec{j}=+\\frac{\\partial\\rho}{\\partial t}\\)',
      'Ta sama faza, \\(c=1/\\sqrt{\\varepsilon_0\\mu_0}\\), \\(\\nabla\\cdot\\vec{j}=-\\frac{\\partial\\rho}{\\partial t}\\)'
    ],
    correctIndex: 3,
    explanation: 'Z równań Maxwella wynika istnienie poprzecznych fal EM (\\(\\vec{E}\\perp\\vec{B}\\) w tej samej fazie, \\(c = 1/\\sqrt{\\varepsilon_0\\mu_0}\\)) oraz prawo zachowania ładunku \\(\\nabla\\cdot\\vec{j} = -\\partial\\rho/\\partial t\\).',
    flashcardFront: 'Wnioski z równań Maxwella:',
    flashcardBack: [
      'Istnienie fal EM: \\(\\vec{E}\\perp\\vec{B}\\perp\\vec{v}\\), ta sama faza, \\(c = 1/\\sqrt{\\varepsilon_0\\mu_0}\\).',
      'Zmienne pola \\(\\vec{E}\\) i \\(\\vec{B}\\) są nierozłączne.',
      'Prawo zachowania ładunku: \\(\\nabla\\cdot\\vec{j} = -\\frac{\\partial\\rho}{\\partial t}\\).'
    ],
    tips: [
      'Drgania \\(\\vec{E}\\) i \\(\\vec{B}\\) w fali płaskiej są w tej samej fazie.',
      '\\(c = 1/\\sqrt{\\varepsilon_0\\mu_0} \\approx 3\\cdot 10^8\\ \\mathrm{m/s}\\).',
      'W prawie zachowania ładunku stoi minus.'
    ],
    tip: 'Ta sama faza, c = 1/√(ε₀μ₀), ∇·j = -∂ρ/∂t.',
    relatedRoute: '/teoria/fala-propagacja#q1'
  },
  {
    id: 'em-maxwell-units',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Poprawne jednostki SI dla \\(\\vec{E}, \\vec{H}, \\vec{D}, \\vec{B}, \\vec{j}, \\rho\\) to:',
    options: [
      '\\(\\mathrm{V/m^2,\\ A/m^2,\\ C/m,\\ T\\cdot m,\\ A/m,\\ C/m^2}\\)',
      '\\(\\mathrm{V/m,\\ A/m,\\ As/m^2,\\ Vs/m^2,\\ A/m^2,\\ C/m^3}\\)',
      '\\(\\mathrm{A/m,\\ V/m,\\ Vs/m^2,\\ As/m^2,\\ A/m^2,\\ C/m^3}\\)',
      '\\(\\mathrm{V/m,\\ A/m,\\ F/m,\\ H/m,\\ S/m,\\ C/m^3}\\)'
    ],
    correctIndex: 1,
    explanation: 'Natężenia: \\(\\vec{E}\\ [\\mathrm{V/m}]\\), \\(\\vec{H}\\ [\\mathrm{A/m}]\\); indukcje: \\(\\vec{D}\\ [\\mathrm{As/m^2 = C/m^2}]\\), \\(\\vec{B}\\ [\\mathrm{Vs/m^2 = T}]\\); \\(\\vec{j}\\ [\\mathrm{A/m^2}]\\); \\(\\rho\\ [\\mathrm{C/m^3}]\\).',
    flashcardFront: 'Jednostki SI (Maxwella i materiałowe):',
    flashcardBack: [
      '\\(\\vec{E}\\ [\\mathrm{V/m}]\\), \\(\\vec{H}\\ [\\mathrm{A/m}]\\), \\(\\sigma\\ [\\mathrm{1/(\\Omega m)}]\\).',
      '\\(\\vec{D}\\ [\\mathrm{As/m^2}]\\), \\(\\vec{B}\\ [\\mathrm{Vs/m^2 = T}]\\), \\(\\vec{j}\\ [\\mathrm{A/m^2}]\\), \\(\\rho\\ [\\mathrm{C/m^3}]\\).',
      '\\(\\varepsilon_0\\ [\\mathrm{F/m}]\\), \\(\\mu_0\\ [\\mathrm{H/m}]\\); \\(\\varepsilon_r, \\mu_r\\) bezwymiarowe.'
    ],
    tips: [
      'Natężenia (E, H) dzielimy przez metr.',
      'Indukcje (D, B) i prąd j dzielimy przez \\(\\mathrm{m^2}\\).',
      '\\(\\rho\\) to ładunek na objętość: \\(\\mathrm{C/m^3}\\).'
    ],
    tip: 'E [V/m], H [A/m], D [As/m²], B [T], j [A/m²], ρ [C/m³].',
    relatedRoute: '/teoria/fala-propagacja#q1'
  },
  {
    id: 'em-material-media',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier2',
    question: 'Ośrodek, którego parametry \\(\\varepsilon, \\mu, \\sigma\\) zależą od częstotliwości, to ośrodek:',
    options: [
      'Anizotropowy',
      'Nieliniowy',
      'Dyspersyjny',
      'Niejednorodny'
    ],
    correctIndex: 2,
    explanation: 'Zależność od częstotliwości = dyspersyjny; od kierunku pola = anizotropowy; od natężenia pola = nieliniowy; od współrzędnych = niejednorodny; \\(\\sigma=0\\) = bezstratny (tylko próżnia).',
    flashcardFront: 'Równania materiałowe i rodzaje ośrodków:',
    flashcardBack: [
      '\\(\\vec{D}=\\varepsilon_0\\varepsilon_r\\vec{E}\\), \\(\\vec{B}=\\mu_0\\mu_r\\vec{H}\\), \\(\\vec{j}=\\sigma\\vec{E}\\), \\(v_p=c/\\sqrt{\\varepsilon_r\\mu_r}\\).',
      'Dyspersyjny (\\(f\\)), anizotropowy (kierunek), nieliniowy (natężenie), niejednorodny (położenie).',
      'Bezstratny: \\(\\sigma = 0\\) (tylko próżnia).'
    ],
    tips: [
      'Kierunek pola to izotropia/anizotropia.',
      'Natężenie pola to liniowość/nieliniowość.',
      'Częstotliwość to dyspersja.'
    ],
    tip: 'Zależy od f = dyspersyjny; kierunku = anizotropowy; natężenia = nieliniowy; położenia = niejednorodny.',
    relatedRoute: '/teoria/fala-propagacja#q2'
  },
  {
    id: 'em-boundary-diel',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Na granicy dwóch dielektryków (\\(\\rho_s=0,\\ j_s=0\\)) ciągłe są:',
    options: [
      'Styczne \\(E_t, H_t\\) i normalne \\(D_n, B_n\\)',
      'Normalne \\(E_n, H_n\\) i styczne \\(D_t, B_t\\)',
      'Wszystkie składowe \\(\\vec{E}\\) i \\(\\vec{B}\\)',
      'Tylko styczne \\(D_t\\) i \\(B_t\\)'
    ],
    correctIndex: 0,
    explanation: 'Styczne natężenia (\\(E_{1t}=E_{2t},\\ H_{1t}=H_{2t}\\)) oraz normalne indukcje (\\(D_{1n}=D_{2n},\\ B_{1n}=B_{2n}\\)) przechodzą przez granicę bez skoku.',
    flashcardFront: 'Warunki brzegowe: dielektryk – dielektryk:',
    flashcardBack: [
      'Ciągłe styczne natężenia: \\(E_{1t}=E_{2t}\\), \\(H_{1t}=H_{2t}\\).',
      'Ciągłe normalne indukcje: \\(D_{1n}=D_{2n}\\), \\(B_{1n}=B_{2n}\\).',
      'Ogólnie: \\(D_{1n}-D_{2n}=\\rho_s\\), \\(H_{1t}-H_{2t}=j_s\\).'
    ],
    tips: [
      'Styczne = natężenia (E, H).',
      'Normalne = indukcje (D, B).',
      'Gdy \\(\\rho_s = 0\\) i \\(j_s = 0\\), nie ma skoków.'
    ],
    tip: 'Ciągłe: E_t, H_t oraz D_n, B_n.',
    relatedRoute: '/teoria/swiatlowody#qwb'
  },
  {
    id: 'em-boundary-cond',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Które składowe ZERUJĄ się na granicy idealny przewodnik – dielektryk?',
    options: [
      '\\(E_n = 0\\) oraz \\(B_t = 0\\)',
      '\\(E_t = 0\\) oraz \\(B_t = 0\\)',
      '\\(E_n = 0\\) oraz \\(B_n = 0\\)',
      '\\(E_t = 0\\) oraz \\(B_n = 0\\)'
    ],
    correctIndex: 3,
    explanation: 'Wewnątrz idealnego przewodnika \\(\\vec{E}=0, \\vec{B}=0\\), więc na powierzchni \\(E_t = 0\\) (\\(\\vec{E}\\) prostopadłe), \\(B_n = 0\\) (\\(\\vec{B}\\) styczne), a \\(D_n = \\rho_s\\) i \\(H_t = j_s\\).',
    flashcardFront: 'Warunki brzegowe: idealny przewodnik – dielektryk:',
    flashcardBack: [
      'Wewnątrz przewodnika: \\(\\vec{E}=0\\), \\(\\vec{B}=0\\).',
      'Na granicy: \\(E_t=0\\) (\\(\\vec{E}\\perp\\)) oraz \\(B_n=0\\) (\\(\\vec{B}\\parallel\\)).',
      'Skoki: \\(D_n=\\rho_s\\), \\(H_t=j_s\\).'
    ],
    tips: [
      'Linie \\(\\vec{E}\\) wchodzą w metal prostopadle (\\(E_t=0\\)).',
      'Linie \\(\\vec{B}\\) ślizgają się po metalu stycznie (\\(B_n=0\\)).',
      'Na powierzchni mogą płynąć \\(j_s\\) i gromadzić się \\(\\rho_s\\).'
    ],
    tip: 'Przewodnik–dielektryk: E_t = 0, B_n = 0, D_n = ρ_s, H_t = j_s.',
    relatedRoute: '/teoria/swiatlowody#qwb'
  },
  {
    id: 'em-wave-phenomena',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Co NIE ulega zmianie podczas załamania fali na granicy dwóch ośrodków?',
    options: [
      'Długość fali \\(\\lambda\\)',
      'Częstotliwość fali \\(f\\)',
      'Prędkość propagacji \\(v\\)',
      'Kierunek rozchodzenia się'
    ],
    correctIndex: 1,
    explanation: 'Podczas załamania (\\(n_1\\sin\\theta_1=n_2\\sin\\theta_2\\)) zmieniają się prędkość, długość fali i kierunek, a częstotliwość \\(f\\) pozostaje stała.',
    flashcardFront: 'Zjawiska falowe (załamanie, dyfrakcja, Young):',
    flashcardBack: [
      'Załamanie: \\(n_1\\sin\\theta_1=n_2\\sin\\theta_2\\); zmienia się \\(\\lambda\\) i \\(v\\), STAŁA częstotliwość \\(f\\).',
      'Dyfrakcja: ugięcie na krawędzi przeszkody (najwyraźniejsze dla rozmiaru \\(\\approx\\lambda\\)).',
      'Young: max \\(d\\sin\\theta = n\\lambda\\), min \\(d\\sin\\theta = (n+\\frac{1}{2})\\lambda\\).'
    ],
    tips: [
      'Częstotliwość zależy tylko od źródła fali.',
      'W innym ośrodku zmienia się prędkość \\(v = c/n\\).',
      'Ze zmianą \\(v\\) zmienia się długość fali \\(\\lambda = v/f\\).'
    ],
    tip: 'Załamanie: f = const (zmienia się λ i v). Young: max nλ, min (n+½)λ.',
    relatedRoute: '/teoria/fala-propagacja#q3'
  },
  {
    id: 'em-prop-atmos-modes',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier2',
    question: 'Dzięki jakiemu zjawisku dociera fala troposferyczna i które fale odbijają się od jonosfery?',
    options: [
      'Dyfrakcji; fale ultrakrótkie i mikrofale',
      'Odbicia od stratosfery; wyłącznie fale długie',
      'Refrakcji w troposferze; głównie fale średnie i krótkie',
      'Interferencji; fale satelitarne'
    ],
    correctIndex: 2,
    explanation: 'Fala troposferyczna (ultrakrótka) załamuje się w troposferze (10–18 km); fale średnie i krótkie odbijają się od jonosfery (~600 km, zmienny zasięg dzień/noc), a wyższe \\(f\\) ją przenikają (satelity).',
    flashcardFront: 'Fale powierzchniowe, troposferyczne i jonosferyczne:',
    flashcardBack: [
      'Powierzchniowe: wzdłuż Ziemi (zasięg maleje ze spadkiem \\(\\lambda\\)).',
      'Troposferyczne: fale ultrakrótkie dzięki refrakcji (troposfera 10–18 km; nad nią obojętna stratosfera).',
      'Jonosferyczne: średnie i krótkie odbijają się (~600 km, dzień/noc); wyższe \\(f\\) przenikają (satelity).'
    ],
    tips: [
      'W troposferze dominuje refrakcja (załamanie).',
      'Jonosfera odbija głównie fale średnie i krótkie.',
      'Fale satelitarne przenikają jonosferę.'
    ],
    tip: 'Troposfera = refrakcja (ultrakrótkie); jonosfera = odbicia (średnie/krótkie).',
    relatedRoute: '/teoria/fala-propagacja#q4'
  },
  {
    id: 'em-atmos-attenuation',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier1',
    question: 'Co powoduje największe tłumienie w troposferze i gdzie leżą pierwsze piki \\(\\mathrm{H_2O}\\) i \\(\\mathrm{O_2}\\)?',
    options: [
      'Opady; \\(\\mathrm{H_2O}\\) ~22 GHz i \\(\\mathrm{O_2}\\) ~60 GHz',
      'Pyły; \\(\\mathrm{H_2O}\\) ~60 GHz i \\(\\mathrm{O_2}\\) ~22 GHz',
      'Mgła; \\(\\mathrm{H_2O}\\) ~2 GHz i \\(\\mathrm{O_2}\\) ~10 GHz',
      'Azot; \\(\\mathrm{H_2O}\\) ~22 MHz i \\(\\mathrm{O_2}\\) ~60 MHz'
    ],
    correctIndex: 0,
    explanation: 'Największe tłumienie wywołują opady. Absorpcja na \\(\\mathrm{H_2O}\\) i \\(\\mathrm{O_2}\\) jest pomijalna poniżej 2 GHz, ma piki przy ~22 GHz (\\(\\mathrm{H_2O}\\)) i ~60 GHz (\\(\\mathrm{O_2}\\)) oraz maleje z wysokością (4 km vs 0 m n.p.m.).',
    flashcardFront: 'Tłumienie w atmosferze (Rys. 3.9, ITU-R P.676):',
    flashcardBack: [
      'Największe tłumienie: opady (ponadto mgła, \\(\\mathrm{H_2O/O_2}\\), pyły/dymy).',
      'Absorpcja \\(\\mathrm{H_2O/O_2}\\): pomijalna < 2 GHz; piki: \\(\\mathrm{H_2O}\\) ~22/183/325 GHz, \\(\\mathrm{O_2}\\) ~60/118 GHz.',
      'Na wysokości 4 km n.p.m. tłumienie jest wyraźnie niższe niż nad morzem.'
    ],
    tips: [
      'Opady tłumią najsilniej.',
      'Poniżej 2 GHz absorpcja na \\(\\mathrm{H_2O/O_2}\\) jest pomijalna.',
      '22 GHz = para wodna, 60 GHz = tlen.'
    ],
    tip: 'Opady = max tłumienia; piki H₂O ~22 GHz, O₂ ~60 GHz (<2 GHz pomijalne).',
    relatedRoute: '/teoria/fala-propagacja#q5'
  },
  {
    id: 'em-antenna-fresnel',
    category: 'fale_em',
    categoryLabel: 'Fale i propagacja EM',
    tier: 'tier2',
    question: 'Który wzór określa promień \\(n\\)-tej strefy Fresnela \\(R_n\\)?',
    options: [
      '\\(R_n = \\frac{n\\lambda d_1 d_2}{d_1+d_2}\\)',
      '\\(R_n = \\sqrt{\\frac{\\lambda(d_1+d_2)}{n d_1 d_2}}\\)',
      '\\(R_n = n\\sqrt{\\frac{\\lambda d_1 d_2}{d_1+d_2}}\\)',
      '\\(R_n = \\sqrt{\\frac{n\\lambda d_1 d_2}{d_1+d_2}}\\)'
    ],
    correctIndex: 3,
    explanation: 'Numer strefy \\(n\\) stoi pod pierwiastkiem: \\(R_n = \\sqrt{\\frac{n\\lambda d_1 d_2}{d_1+d_2}}\\) (w połowie trasy \\(R_1 = \\frac{1}{2}\\sqrt{\\lambda D}\\)). Im wyższa \\(f\\), tym smuklejsza elipsoida.',
    flashcardFront: 'Zasięg anteny i strefa Fresnela:',
    flashcardBack: [
      'Horyzont: \\(d_0 = \\sqrt{2R_Z}(\\sqrt{H_N}+\\sqrt{H_O})\\) (\\(R_Z \\approx 6400\\ \\mathrm{km}\\)).',
      'Friis: \\(P_O[\\mathrm{dBm}] = P_S+G_S+G_O-20\\log_{10}(f_{\\mathrm{MHz}}R_{\\mathrm{km}})-32,44\\).',
      'Strefa Fresnela: \\(R_n = \\sqrt{\\frac{n\\lambda d_1 d_2}{d_1+d_2}}\\) (I strefa wolna od przeszkód).'
    ],
    tips: [
      'Cały ułamek z \\(n\\) znajduje się pod pierwiastkiem.',
      'W połowie trasy (\\(d_1=d_2=D/2\\)) daje to \\(\\frac{1}{2}\\sqrt{\\lambda D}\\).',
      'Strefa bliska = Fresnel, daleka = Fraunhofer.'
    ],
    tip: 'R_n = √(nλd₁d₂/(d₁+d₂)); d₀ = √(2R_Z)(√H_N+√H_O); Friis ma -32,44.',
    relatedRoute: '/teoria/fala-propagacja#q6'
  },

  // =========================================================================
  // 2. ŚWIATŁOWODY I BUDŻET MOCY
  // =========================================================================
  {
    id: 'opt-tir-cond',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Warunek całkowitego wewnętrznego odbicia w światłowodzie to:',
    options: [
      '\\(n_1 < n_2\\) i \\(\\theta_1 < \\arcsin(n_1/n_2)\\)',
      '\\(n_1 = n_2\\) i \\(\\theta_1 = 45^\\circ\\)',
      '\\(n_1 > n_2\\) i \\(\\theta_1 > \\arcsin(n_2/n_1)\\)',
      '\\(n_1 > n_2\\) i \\(\\theta_1 < \\arccos(n_2/n_1)\\)'
    ],
    correctIndex: 2,
    explanation: 'Rdzeń ma wyższy współczynnik załamania niż płaszcz (\\(n_1 > n_2\\), ok. 1,44–1,48), a kąt padania musi przekraczać kąt graniczny \\(\\theta_c = \\arcsin(n_2/n_1)\\).',
    flashcardFront: 'Warunek propagacji w światłowodzie (TIR):',
    flashcardBack: [
      'Współczynniki: \\(n_1 > n_2\\) (kwarc: 1,44–1,48, różnica ok. 1%).',
      'Kąt padania: \\(\\theta_1 > \\theta_c = \\arcsin\\frac{n_2}{n_1}\\).'
    ],
    tips: [
      'Rdzeń (\\(n_1\\)) jest gęstszy optycznie niż płaszcz (\\(n_2\\)).',
      'Z \\(n_1\\sin\\theta_c = n_2\\) wynika \\(\\theta_c = \\arcsin(n_2/n_1)\\).',
      'Kąt padania musi być większy niż \\(\\theta_c\\).'
    ],
    tip: 'n₁ > n₂ oraz θ₁ > θ_c = arcsin(n₂/n₁).',
    relatedRoute: '/teoria/swiatlowody#q7'
  },
  {
    id: 'opt-doping-n',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Które domieszki ZMNIEJSZAJĄ współczynnik załamania kwarcu?',
    options: [
      'Bor (B) i fluor (F)',
      'Ditlenek germanu (\\(\\mathrm{GeO_2}\\)) i fosfor (P)',
      'Glin (Al) i chlor (Cl)',
      'Złoto (Au) i srebro (Ag)'
    ],
    correctIndex: 0,
    explanation: 'Bor (B) i fluor (F) zmniejszają współczynnik załamania \\(n\\), natomiast \\(\\mathrm{GeO_2}\\), P, Al i Cl go zwiększają.',
    flashcardFront: 'Domieszkowanie światłowodów kwarcowych:',
    flashcardBack: [
      'Zwiększają \\(n\\): \\(\\mathrm{GeO_2}\\), fosfor (P), glin (Al), chlor (Cl).',
      'Zmniejszają \\(n\\): bor (B), fluor (F).'
    ],
    tips: [
      'Domieszki obniżające \\(n\\) to dwie litery: B i F.',
      '\\(\\mathrm{GeO_2}\\) typowo podnosi \\(n\\) w rdzeniu.',
      'Różnica \\(n_1-n_2\\) wynosi ok. 1%.'
    ],
    tip: 'Wzrost n: GeO₂, P, Al, Cl. Spadek n: B, F.',
    relatedRoute: '/teoria/swiatlowody#q7'
  },
  {
    id: 'opt-v-singlemode',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Jaki jest warunek jednomodowości (SMF) i który mod się wtedy wzbudza?',
    options: [
      '\\(V > 2,405\\), mod \\(\\mathrm{TE_{01}}\\)',
      '\\(V < 2,405\\), mod podstawowy \\(\\mathrm{HE_{11}}\\)',
      '\\(V < 1,0\\), mod \\(\\mathrm{TEM}\\)',
      '\\(V = 2,405\\), mod \\(\\mathrm{TM_{01}}\\)'
    ],
    correctIndex: 1,
    explanation: 'Dla \\(V = \\frac{2\\pi a}{\\lambda_0}\\sqrt{n_1^2-n_2^2} < 2,405\\) wzbudza się tylko mod \\(\\mathrm{HE_{11}}\\) (częstotliwość graniczna 0; rdzeń SMF ~9 \\(\\mu\\mathrm{m}\\), MMF ~50 \\(\\mu\\mathrm{m}\\)).',
    flashcardFront: 'Parametr \\(V\\) i warunek jednomodowości (SMF):',
    flashcardBack: [
      '\\(V = \\frac{2\\pi a}{\\lambda_0}\\sqrt{n_1^2-n_2^2} \\cong \\frac{2\\pi a}{\\lambda_0}n_1\\sqrt{2\\Delta}\\).',
      'SMF: \\(V < 2,405\\) \\(\\Rightarrow\\) tylko mod \\(\\mathrm{HE_{11}}\\) (rdzeń ~9 \\(\\mu\\mathrm{m}\\); MMF ~50 \\(\\mu\\mathrm{m}\\)).'
    ],
    tips: [
      'Stała graniczna to 2,405.',
      'Jednomodowy wymaga \\(V\\) MNIEJSZEGO od 2,405.',
      'Mod podstawowy to \\(\\mathrm{HE_{11}}\\).'
    ],
    tip: 'SMF: V < 2,405 → tylko mod HE₁₁ (rdzeń ~9 μm).',
    relatedRoute: '/teoria/swiatlowody#q8'
  },
  {
    id: 'opt-modes-deps',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Który parametr NIE wpływa na liczbę modów w światłowodzie?',
    options: [
      'Promień rdzenia \\(a\\)',
      'Długość fali \\(\\lambda_0\\)',
      'Różnica \\(n_1 - n_2\\)',
      'Moc nadajnika (lasera)'
    ],
    correctIndex: 3,
    explanation: 'Liczba modów zależy wyłącznie od \\(V\\), czyli od \\(a\\), \\(n_1, n_2\\) (i \\(n_1-n_2\\)) oraz \\(\\lambda_0\\) — moc lasera nie ma wpływu. W światłowodzie istnieją mody TE, TM, HE i EH.',
    flashcardFront: 'Rodzaje modów i od czego zależy ich liczba:',
    flashcardBack: [
      '4 rodzaje modów: TE, TM, HE, EH (hybrydowe).',
      'Liczba modów zależy od: \\(a\\), \\(n_1, n_2\\) (i \\(n_1-n_2\\)), \\(\\lambda_0\\).',
      'Moc nadajnika NIE wpływa na liczbę modów!'
    ],
    tips: [
      'Sprawdź, jakich zmiennych brakuje we wzorze na \\(V\\).',
      '\\(a, n_1, n_2, \\lambda_0\\) są we wzorze na \\(V\\).',
      'Mocy lasera w tym wzorze nie ma.'
    ],
    tip: 'Mody: TE, TM, HE, EH. Zależy od a, n₁, n₂, λ₀ — NIE od mocy!',
    relatedRoute: '/teoria/swiatlowody#q8'
  },
  {
    id: 'opt-step-vs-grad',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Zmiana profilu MMF ze skokowego na gradientowy powoduje:',
    options: [
      '\\(M\\) spada 2× (\\(V^2/4\\)), \\(\\sigma_\\tau \\propto \\Delta^2\\)',
      '\\(M\\) rośnie 2× (\\(V^2/2\\)), \\(\\sigma_\\tau \\propto \\Delta\\)',
      '\\(M\\) spada do 1, \\(\\sigma_\\tau = 0\\)',
      '\\(M\\) bez zmian, \\(\\sigma_\\tau\\) spada 2×'
    ],
    correctIndex: 0,
    explanation: 'Profil paraboliczno-gradientowy zmniejsza liczbę modów o połowę (\\(V^2/4\\)) i redukuje poszerzenie impulsu z \\(\\propto \\Delta\\) do \\(\\propto \\Delta^2\\) (ponieważ \\(\\Delta \\ll 1\\)). W SMF pozostaje 1 mod.',
    flashcardFront: 'Zmiana profilu: skokowy \\(\\to\\) gradientowy (2025 Z1 A):',
    flashcardBack: [
      'MMF — mody: \\(M \\cong \\frac{V^2}{2} \\to \\frac{V^2}{4}\\) (2× mniej).',
      'MMF — impuls: \\(\\sigma_\\tau \\approx \\frac{L}{c_1}\\Delta \\to \\frac{L}{2c_1}\\Delta^2\\) (ogromny spadek!).',
      'SMF: nadal 1 mod; zmiana \\(\\lambda\\) zmienia \\(V\\), zmiana mocy nie zmienia.'
    ],
    tips: [
      'Skokowy ma 2 w mianowniku (\\(V^2/2\\)), gradientowy ma 4 (\\(V^2/4\\)).',
      'W profilu gradientowym pojawia się \\(\\Delta^2\\).',
      'Dla \\(\\Delta \\approx 0,01\\) kwadrat \\(\\Delta^2\\) jest 100× mniejszy.'
    ],
    tip: 'MMF skokowy → gradientowy: M z V²/2 na V²/4; σ_τ z (L/c₁)Δ na (L/2c₁)Δ².',
    relatedRoute: '/teoria/swiatlowody#q8'
  },
  {
    id: 'opt-windows',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'W którym oknie transmisyjnym tłumienie kwarcu jest najmniejsze (< 0,2 dB/km)?',
    options: [
      'I okno — 850 nm',
      'II okno — 1310 nm',
      'III okno — 1550 nm',
      'Pasmo absorpcji \\(\\mathrm{OH^-}\\) — 1400 nm'
    ],
    correctIndex: 2,
    explanation: 'I okno (850 nm): krótkie MMF; II okno (1300/1310 nm): 75–100 km, SMF/MMF; III okno (1550 nm): najmniejsze tłumienie (< 0,2 dB/km), dalekosiężne SMF, wzmacniacze EDFA i Ramana.',
    flashcardFront: 'Trzy okna transmisyjne i wzór na tłumienie:',
    flashcardBack: [
      '\\(\\alpha_{\\mathrm{dB/km}} = \\frac{10}{L}\\log_{10}\\frac{P(0)}{P(L)}\\) (nie zmienia kształtu impulsów).',
      'I: 850 nm (krótkie MMF); II: 1300/1310 nm (75–100 km, SMF/MMF).',
      'III: 1550 nm (< 0,2 dB/km, dalekie SMF, wzmacniacze EDFA / Ramana).'
    ],
    tips: [
      'Trzy okna to 850, 1310 i 1550 nm.',
      'Globalne minimum tłumienia leży w III oknie.',
      'W III oknie pracują wzmacniacze EDFA.'
    ],
    tip: 'Okna: 850 nm (I), 1310 nm (II), 1550 nm (III — min. <0,2 dB/km, EDFA).',
    relatedRoute: '/teoria/swiatlowody#q9'
  },
  {
    id: 'opt-attenuation-mech',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Jak zależy rozpraszanie Rayleigha w światłowodzie od długości fali \\(\\lambda\\)?',
    options: [
      'Proporcjonalnie do \\(\\lambda^4\\)',
      'Proporcjonalnie do \\(1/\\lambda^4\\)',
      'Proporcjonalnie do \\(1/\\lambda\\)',
      'Nie zależy od \\(\\lambda\\)'
    ],
    correctIndex: 1,
    explanation: 'Rozpraszanie Rayleigha (lokalne niejednorodności < \\(\\lambda\\)) rośnie jak \\(1/\\lambda^4\\), więc słabnie przy dłuższych falach. Pozostałe straty: absorpcja UV/IR, jony \\(\\mathrm{OH^-}\\), rozpraszanie Mie oraz Raman/Brillouin.',
    flashcardFront: 'Mechanizmy tłumienia w światłowodzie (Rys. 4.5):',
    flashcardBack: [
      'Rayleigh: niejednorodności < \\(\\lambda\\), straty \\(\\propto 1/\\lambda^4\\) (maleją z \\(\\lambda\\)).',
      'Absorpcja: UV, IR (drgania molekuł), zanieczyszczenia (jony metali, pik \\(\\mathrm{OH^-}\\) ~1400 nm).',
      'Mie (niedoskonałości struktury) oraz Raman/Brillouin (duże moce).'
    ],
    tips: [
      'Rayleigh dominuje przy krótkich falach (UV).',
      'W wykładniku stoi 4. potęga w mianowniku.',
      'Im większe \\(\\lambda\\), tym słabszy Rayleigh.'
    ],
    tip: 'Rayleigh ∝ 1/λ⁴ + Mie (struktura) + absorpcja (UV/IR/OH⁻) + Raman/Brillouin.',
    relatedRoute: '/teoria/swiatlowody#q9'
  },
  {
    id: 'opt-dispersion-types',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Która dyspersja NIE występuje w światłowodzie jednomodowym (SMF)?',
    options: [
      'Chromatyczna',
      'Materiałowa',
      'Polaryzacyjna (PMD)',
      'Modowa (modalna)'
    ],
    correctIndex: 3,
    explanation: 'Dyspersja modowa występuje wyłącznie w światłowodach wielomodowych (MMF). W jednomodowych (SMF) dominuje dyspersja chromatyczna (plus PMD na bardzo dużych dystansach).',
    flashcardFront: '3 rodzaje dyspersji — co gdzie występuje:',
    flashcardBack: [
      'Modowa: WYŁĄCZNIE w wielomodowych (MMF).',
      'Chromatyczna: dominuje w jednomodowych (SMF).',
      'Polaryzacyjna (PMD): 2 polaryzacje (zmiany geometrii) — łącza transoceaniczne.'
    ],
    tips: [
      'W SMF biegnie tylko jeden mod.',
      'Dlatego mody nie mogą mieć różnych prędkości.',
      'W SMF dominuje dyspersja chromatyczna.'
    ],
    tip: 'Modowa = tylko MMF. W SMF dominuje chromatyczna (+ PMD na wielkich dystansach).',
    relatedRoute: '/teoria/swiatlowody#q10'
  },
  {
    id: 'opt-dispersion-chromatic',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Jakie są składniki dyspersji chromatycznej i wzór na poszerzenie impulsu \\(\\sigma_\\tau\\)?',
    options: [
      '\\(D_\\lambda + D_W\\) (przeciwne znaki); \\(\\sigma_\\tau = |D_C|\\sigma_\\lambda L\\)',
      '\\(D_\\lambda + D_W\\) (te same znaki); \\(\\sigma_\\tau = |D_C|\\sigma_\\lambda\\sqrt{L}\\)',
      '\\(D_{\\mathrm{mod}} + D_{\\mathrm{PMD}}\\); \\(\\sigma_\\tau = |D_C|L/\\sigma_\\lambda\\)',
      'Wyłącznie \\(D_\\lambda\\); \\(\\sigma_\\tau = D_\\lambda^2 L\\)'
    ],
    correctIndex: 0,
    explanation: 'Dyspersja chromatyczna \\(D_C = \\frac{d\\tau}{d\\lambda} = D_\\lambda + D_W\\) [ps/(km·nm)] jest sumą materiałowej (\\(D_\\lambda = -\\frac{\\lambda}{c}\\frac{d^2n}{d\\lambda^2}\\), zero ok. 1,3 \\(\\mu\\mathrm{m}\\)) i falowodowej (\\(D_W = \\frac{V^2}{2\\pi c}\\frac{d^2\\beta}{dV^2}\\), przeciwny znak).',
    flashcardFront: 'Dyspersja chromatyczna — składniki i wzory:',
    flashcardBack: [
      '\\(D_C = \\frac{d\\tau}{d\\lambda} = D_\\lambda + D_W\\) [ps/(km·nm)] (\\(D_W\\) ma przeciwny znak do \\(D_\\lambda\\)).',
      '\\(D_\\lambda = -\\frac{\\lambda}{c}\\frac{d^2n}{d\\lambda^2}\\) (\\(=0\\) ok. 1,3 \\(\\mu\\mathrm{m}\\)); \\(D_W = \\frac{V^2}{2\\pi c}\\frac{d^2\\beta}{dV^2}\\).',
      'Poszerzenie: \\(\\sigma_\\tau = |D_C|\\sigma_\\lambda L\\).'
    ],
    tips: [
      'Falowodowa częściowo kompensuje materiałową (przeciwny znak).',
      'Jednostka [ps/(km·nm)] mnoży się przez [km] i [nm].',
      'W \\(\\mathrm{SiO_2}\\) \\(D_\\lambda\\) zeruje się przy ~1,3 \\(\\mu\\mathrm{m}\\).'
    ],
    tip: 'D_C = D_λ + D_W (przeciwne znaki); σ_τ = |D_C|·σ_λ·L.',
    relatedRoute: '/teoria/swiatlowody#q10'
  },
  {
    id: 'opt-dispersion-comp',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Jak wyznacza się długość światłowodu kompensującego \\(L_{DCF}\\) (\\(D_{DCF} < 0\\))?',
    options: [
      '\\(L_{DCF} = \\frac{L_{SMF}\\cdot D_{DCF}}{D_{SMF}}\\)',
      '\\(L_{DCF} = L_{SMF}\\cdot(D_{SMF} + D_{DCF})\\)',
      '\\(L_{DCF} = -\\frac{L_{SMF}\\cdot D_{SMF}}{D_{DCF}}\\)',
      '\\(L_{DCF} = -\\frac{D_{DCF}}{L_{SMF}\\cdot D_{SMF}}\\)'
    ],
    correctIndex: 2,
    explanation: 'Elementy kompensujące (DCF, moduł DCM, siatka Bragga FBG) mają ujemne \\(D\\). Z \\(L_{SMF}D_{SMF}+L_{DCF}D_{DCF}=0\\) wynika \\(L_{DCF}=-\\frac{L_{SMF}D_{SMF}}{D_{DCF}}\\), a dla DCM/FBG: \\(D=-L_{SMF}D_{SMF}\\) [ps/nm].',
    flashcardFront: 'Kompensacja dyspersji (DCF, DCM, siatka Bragga):',
    flashcardBack: [
      'Wszystkie kompensatory mają UJEMNY współczynnik dyspersji.',
      'DCF: \\(L_{DCF} = -\\frac{L_{SMF}D_{SMF}}{D_{DCF}}\\) (zaleta: wiele \\(\\lambda\\) naraz; wada: duże tłumienie).',
      'DCM / FBG: \\(D = -L_{SMF}D_{SMF}\\) [ps/nm] (FBG + cyrkulator = małe tłumienie ~1 dB).'
    ],
    tips: [
      'Suma dyspersji \\(L_{SMF}D_{SMF} + L_{DCF}D_{DCF}\\) musi dać 0.',
      'Ponieważ \\(D_{DCF} < 0\\), minus daje dodatnią długość.',
      'Siatka Bragga (FBG) ma znacznie mniejsze tłumienie niż DCF.'
    ],
    tip: 'L_DCF = -L_SMF·D_SMF/D_DCF (D_DCF < 0); DCM/FBG: D = -L_SMF·D_SMF.',
    relatedRoute: '/teoria/swiatlowody#q11'
  },
  {
    id: 'opt-dispersion-pros-cons',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Jaka jest główna ZALETA niezerowej dyspersji (włókna G.655) w łączach DWDM?',
    options: [
      'Eliminuje rozpraszanie Rayleigha',
      'Tłumi mieszanie czterofalowe (FWM)',
      'Skraca długość światłowodu DCF do zera',
      'Zwęża impulsy optyczne w czasie'
    ],
    correctIndex: 1,
    explanation: 'Wadą dyspersji jest rozmycie impulsów, ale jej zaletą w DWDM jest tłumienie FWM: niezerowe \\(D\\) różnicuje prędkości grupowe kanałów i niszczy synchronizm fazowy fal.',
    flashcardFront: 'Wady i zalety dyspersji (egzamin 2026 L2 B):',
    flashcardBack: [
      'Wada: rozmycie i nakładanie impulsów, ograniczenie zasięgu/przepływności, koszt tłumienny DCF.',
      'Zaleta: niezerowa dyspersja (włókna G.655) eliminuje/tłumi FWM w DWDM!'
    ],
    tips: [
      'Przy \\(D = 0\\) kanały lecą razem w fazie → maksymalne FWM.',
      'Norma włókien niezerowo-dyspersyjnych to G.655.',
      'Większe \\(D\\) = słabsze FWM, ale dłuższy DCF.'
    ],
    tip: 'Wada: rozmycie impulsów. Zaleta: niezerowa dyspersja (G.655) tłumi FWM!',
    relatedRoute: '/teoria/swiatlowody#q10'
  },
  {
    id: 'opt-power-budget-eq',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Które równanie poprawnie zapisuje budżet mocy łącza światłowodowego?',
    options: [
      '\\(P_S + P_C + \\alpha_{SMF}L_{SMF} \\le P_R\\)',
      '\\(P_S - P_C - \\alpha_{SMF}L_{SMF} - \\alpha_{DCF}L_{DCF} \\ge P_R - P_m\\)',
      '\\(P_S - \\alpha_{SMF}L_{SMF} \\ge P_R + P_C\\) (bez DCF)',
      '\\(P_S - P_C - \\alpha_{SMF}L_{SMF} - \\alpha_{DCF}L_{DCF} \\ge P_R + P_m\\)'
    ],
    correctIndex: 3,
    explanation: 'Moce \\(P_S, P_R\\) podaje się w dBm, a straty i margines \\(P_m\\) (typowo 3–6 dB) w dB, bo skala logarytmiczna zamienia mnożenie na proste odejmowanie.',
    flashcardFront: 'Budżet mocy łącza światłowodowego (str. 31):',
    flashcardBack: [
      '\\(P_S - P_C - \\alpha_{SMF}L_{SMF} - \\alpha_{DCF}L_{DCF} \\ge P_R + P_m\\).',
      'Jednostki: \\(P_S, P_R\\) [dBm]; straty i margines [dB].',
      'Typowo: \\(P_m = 3\\text{–}6\\ \\mathrm{dB}\\), \\(\\alpha_{SMF}\\approx 0,2\\ \\mathrm{dB/km}\\), spaw ~0,1 dB, złącze ~0,5 dB.'
    ],
    tips: [
      'Wszystkie straty odejmujemy od mocy nadajnika \\(P_S\\).',
      'Po prawej stronie stoi czułość powiększona o margines: \\(P_R + P_m\\).',
      'Typowy margines bezpieczeństwa \\(P_m\\) to 3–6 dB.'
    ],
    tip: 'P_S - P_C - α_SMF·L_SMF - α_DCF·L_DCF ≥ P_R + P_m (P_m = 3–6 dB).',
    relatedRoute: '/teoria/swiatlowody#q12'
  },
  {
    id: 'opt-receiver-bitrate',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier1',
    question: 'Jak wzrost przepływności \\(B_0\\) wpływa na czułość \\(P_R = 10\\log\\frac{n_0 h f B_0}{10^{-3}}\\) i zasięg?',
    options: [
      'Wymagana moc \\(P_R\\) rośnie, więc odległość między regeneratorami maleje',
      'Wymagana moc \\(P_R\\) maleje, więc odległość między regeneratorami rośnie',
      'Odległość między regeneratorami nie zależy od \\(B_0\\)',
      'Wymagana moc \\(P_R\\) spada do 0 dBm'
    ],
    correctIndex: 0,
    explanation: 'Wzrost \\(B_0\\) podnosi minimalną wymaganą moc \\(P_R\\) (realnie 200–1000 fotonów/bit; idealnie 10), więc maleje dostępny budżet \\(\\alpha L\\) i dystans między regeneratorami.',
    flashcardFront: 'Czułość odbiornika \\(P_R\\) a przepływność \\(B_0\\) (Rys. 4.11):',
    flashcardBack: [
      '\\(P_R[\\mathrm{dBm}] = 10\\log\\frac{n_0 h f B_0}{10^{-3}}\\) (idealnie 10, realnie 200–1000 fotonów/bit).',
      'Wyższe \\(B_0 \\Rightarrow\\) wyższe \\(P_R \\Rightarrow\\) mniejszy zasięg między regeneratorami.'
    ],
    tips: [
      '\\(B_0\\) stoi w liczniku logarytmu.',
      'Większe \\(B_0\\) = mniejszy zapas \\(\\alpha L\\).',
      'Krótsze przęsła między regeneratorami.'
    ],
    tip: 'Wzrost B₀ → wyższa wymagana moc P_R → krótszy zasięg.',
    relatedRoute: '/teoria/swiatlowody#q12'
  },

  // =========================================================================
  // 3. JAKOŚĆ MODULACJI, MULTIPLEKSACJA I DWDM / FWM
  // =========================================================================
  {
    id: 'mod-quality-three',
    category: 'modulacja',
    categoryLabel: 'Jakość modulacji i DWDM',
    tier: 'tier1',
    question: 'Jakie TRZY metody mierzenia jakości modulacji podaje podręcznik?',
    options: [
      'Głębokość \\(m\\), dewiacja \\(\\Delta F\\), pasmo AM',
      'Tłumienność \\(\\alpha\\), parametr \\(V\\), kąt \\(\\theta_c\\)',
      'BER, wykres oczkowy i efektywność widmowa \\(\\Gamma\\)',
      'Moc lasera, temperatura i szerokość widma'
    ],
    correctIndex: 2,
    explanation: 'Rozdział 5.3 podręcznika omawia dokładnie 3 metody: bitową stopę błędu (BER), wykres oczkowy oraz efektywność widmową \\(\\Gamma\\).',
    flashcardFront: 'Trzy podręcznikowe miary jakości modulacji:',
    flashcardBack: [
      '1. Bitowa stopa błędu (BER).',
      '2. Wykres oczkowy.',
      '3. Efektywność widmowa (\\(\\Gamma\\)).'
    ],
    tips: [
      'Pierwsza to stopa błędów bitowych.',
      'Druga to wykres przypominający oko.',
      'Trzecia mierzy [bit/s/Hz].'
    ],
    tip: 'BER, wykres oczkowy, efektywność widmowa Γ.',
    relatedRoute: '/teoria/modulacja#q13'
  },
  {
    id: 'mod-ber-gamma',
    category: 'modulacja',
    categoryLabel: 'Jakość modulacji i DWDM',
    tier: 'tier1',
    question: 'Która para wzorów na BER (ITU-T G.987.1) i efektywność widmową \\(\\Gamma\\) jest poprawna?',
    options: [
      '\\(BER = p_0 p_1 < 10^{-3}\\); \\(\\Gamma = B/R_b\\)',
      '\\(BER = \\frac{p_0+p_1}{2} < 10^{-12}\\); \\(\\Gamma = R_b/B\\)',
      '\\(BER = \\frac{p_0+p_1}{2} > 10^{-12}\\); \\(\\Gamma = R_b\\cdot B\\)',
      '\\(BER = p_0 - p_1 < 10^{-6}\\); \\(\\Gamma = R_b/B\\)'
    ],
    correctIndex: 1,
    explanation: 'BER (błędne bity / wszystkie bity) w normie ITU-T G.987.1 spełnia \\(BER = \\frac{p_0+p_1}{2} < 10^{-12}\\); efektywność widmowa to \\(\\Gamma = R_b/B\\) [bit/s/Hz].',
    flashcardFront: 'Wzory na BER i efektywność widmową \\(\\Gamma\\):',
    flashcardBack: [
      '\\(BER = \\frac{p_0+p_1}{2} < 10^{-12}\\) (norma ITU-T G.987.1).',
      '\\(\\Gamma = \\frac{R_b}{B}\\) [bit/s/Hz] (przepływność na 1 Hz pasma).'
    ],
    tips: [
      'Próg normy ITU-T G.987.1 to \\(< 10^{-12}\\).',
      'BER musi być jak najmniejszy.',
      'Jednostka \\(\\Gamma\\) to [bit/s/Hz], czyli \\(R_b/B\\).'
    ],
    tip: 'BER = (p₀+p₁)/2 < 10⁻¹²; Γ = R_b / B [bit/s/Hz].',
    relatedRoute: '/teoria/modulacja#q13'
  },
  {
    id: 'mod-eye-params',
    category: 'modulacja',
    categoryLabel: 'Jakość modulacji i DWDM',
    tier: 'tier1',
    question: 'Który zestaw wzorów opisuje rozwartość \\(R_0\\), margines szumowy \\(M_S\\) i czas narastania \\(C_{NS}\\) oka?',
    options: [
      '\\(R_0=\\frac{V_{max}-V_{min}}{V\'_{max}-V\'_{min}}\\), \\(M_S=\\frac{V\'_{max}}{V_1}\\), \\(C_{NS}=0,8\\,T_{20-80}\\)',
      '\\(R_0=V\'_{max}-V\'_{min}\\), \\(M_S=V_1\\cdot V\'_{max}\\), \\(C_{NS}=2\\,T_{20-80}\\)',
      '\\(R_0=\\frac{V_1}{V_{max}}\\), \\(M_S=\\frac{V\'_{min}}{V_{min}}\\), \\(C_{NS}=\\Delta T\\)',
      '\\(R_0=\\frac{V\'_{max}-V\'_{min}}{V_{max}-V_{min}}\\), \\(M_S=\\frac{V_1}{V\'_{max}}\\), \\(C_{NS}=1,25\\,T_{20-80}\\)'
    ],
    correctIndex: 3,
    explanation: 'Dodatkowe parametry oka: szerokość (przedział bezpiecznego próbkowania), nachylenie (odporność czasowa), zniekształcenie czasowe \\(\\Delta T\\) (fluktuacje fazy) i ekstynkcja \\(EX\\) (poziom wysoki/niski).',
    flashcardFront: 'Parametry wykresu oczkowego (Rys. 5.4):',
    flashcardBack: [
      '\\(R_0 = \\frac{V\'_{max}-V\'_{min}}{V_{max}-V_{min}}\\), \\(M_S = \\frac{V_1}{V\'_{max}}\\), \\(C_{NS} = 1,25\\,T_{20-80}\\).',
      'Szerokość (czas próbkowania), nachylenie (błędy czasu), \\(\\Delta T\\) (faza), \\(EX\\) (wysoki/niski).'
    ],
    tips: [
      '\\(R_0 \\le 1\\), więc wewnętrzne \\(V\'\\) są w liczniku.',
      'Współczynnik przy \\(T_{20-80}\\) wynosi 1,25.',
      '\\(M_S\\) ma \\(V_1\\) w liczniku.'
    ],
    tip: 'R₀ = (V\'max-V\'min)/(Vmax-Vmin), M_S = V₁/V\'max, C_NS = 1,25·T₂₀₋₈₀.',
    relatedRoute: '/teoria/modulacja#q13'
  },
  {
    id: 'mod-multiplex-types',
    category: 'modulacja',
    categoryLabel: 'Jakość modulacji i DWDM',
    tier: 'tier1',
    question: 'Od jakiej częstotliwości środkowej i z jakimi odstępami podzielono III okno dla DWDM?',
    options: [
      '193,1 THz; co 200, 100, 50 lub 25 GHz',
      '155,0 THz; co 10, 5 lub 1 THz',
      '131,0 THz; co 200, 100 lub 50 MHz',
      '850,0 THz; co 100 lub 50 GHz'
    ],
    correctIndex: 0,
    explanation: 'III okno w DWDM ma częstotliwość środkową 193,1 THz i raster 200/100/50/25 GHz. Inne techniki z podręcznika: TDM/OTDM, FDM, SCM (CATV), CDMA oraz malejące odstępy WDM \\(\\to\\) DWDM \\(\\to\\) DFDM.',
    flashcardFront: 'Multipleksacja i podział III okna w DWDM:',
    flashcardBack: [
      'Rodzaje: TDM/OTDM (czas), FDM (\\(f\\)), SCM (podnośne w CATV), CDMA (kod), WDM \\(\\to\\) DWDM \\(\\to\\) DFDM.',
      'Siatka DWDM (III okno): środek 193,1 THz, odstępy 200 / 100 / 50 / 25 GHz.'
    ],
    tips: [
      '1550 nm odpowiada częstotliwości ok. 193 THz.',
      'Dokładny środek z Rys. 5.7 to 193,1 THz.',
      'Odstępy podaje się w GHz (200, 100, 50, 25).'
    ],
    tip: 'DWDM III okno: środek 193,1 THz, odstępy 200/100/50/25 GHz.',
    relatedRoute: '/teoria/modulacja#q14'
  },
  {
    id: 'mod-fwm-formula',
    category: 'modulacja',
    categoryLabel: 'Jakość modulacji i DWDM',
    tier: 'tier1',
    question: 'Ile fal wtórnych \\(L\\) powstaje w FWM (\\(f_{ijk} = f_i+f_j-f_k\\)) dla \\(N\\) fal podstawowych?',
    options: [
      '\\(L = 2N\\)',
      '\\(L = \\frac{N(N-1)}{2}\\)',
      '\\(L = \\frac{N^2(N-1)}{2}\\)',
      '\\(L = N^3\\)'
    ],
    correctIndex: 2,
    explanation: 'Dla \\(N=2, 4, 8\\) powstaje odpowiednio 2, 24 i 224 fale wtórne (dla 2 fal: \\(2f_1-f_2\\) i \\(2f_2-f_1\\)), rosnące kosztem mocy fal podstawowych \\(\\Rightarrow\\) tłumienie, przesłuchy i wyższy BER.',
    flashcardFront: 'Mieszanie czterofalowe (FWM) — wzory:',
    flashcardBack: [
      'Częstotliwości: \\(f_{ijk} = f_i + f_j - f_k\\) (dla 2 fal: \\(2f_1-f_2\\), \\(2f_2-f_1\\)).',
      'Liczba fal wtórnych: \\(L = \\frac{N^2(N-1)}{2}\\) (\\(N=2\\to 2,\\ 4\\to 24,\\ 8\\to 224\\)).',
      'Skutek: moc wtórnych rośnie kosztem podstawowych \\(\\Rightarrow\\) tłumienie, przesłuchy, wyższy BER.'
    ],
    tips: [
      'Sprawdź dla \\(N=2\\): musi wyjść dokładnie 2 fale.',
      'W liczniku stoi kwadrat \\(N^2\\) razy \\((N-1)\\).',
      'FWM to proces nieliniowy trzeciego rzędu.'
    ],
    tip: 'FWM: f_ijk = f_i+f_j-f_k; L = N²(N-1)/2 (2→2, 4→24, 8→224).',
    relatedRoute: '/teoria/modulacja#q15'
  },
  {
    id: 'mod-dwdm-power-mitigation',
    category: 'modulacja',
    categoryLabel: 'Jakość modulacji i DWDM',
    tier: 'tier1',
    question: 'Jak wzrost mocy nadajnika w DWDM wpływa na przesłuchy liniowe i nieliniowe?',
    options: [
      'Zwiększa liniowe i zmniejsza nieliniowe',
      'Zmniejsza liniowe, ale nasila nieliniowe (FWM, SRS, SBS, XPM)',
      'Zmniejsza oba rodzaje przesłuchów',
      'Nie wpływa na żadne przesłuchy'
    ],
    correctIndex: 1,
    explanation: 'Większa moc tłumi przesłuchy liniowe, lecz nasila nieliniowości (FWM, Raman, Brillouin, XPM). FWM ogranicza się przez włókna G.655 (\\(D\\ne 0\\)), kontrolę mocy oraz większy lub nierówny odstęp kanałów.',
    flashcardFront: 'Przesłuchy w DWDM i ograniczanie FWM:',
    flashcardBack: [
      'Wzrost mocy: ↓ przesłuchy liniowe, ↑ nieliniowe (FWM, Raman, Brillouin, XPM).',
      'Ograniczanie FWM: włókna G.655 (\\(D\\ne 0\\)), kontrola mocy, większy/nierówny odstęp.'
    ],
    tips: [
      'Zjawiska nieliniowe rosną wraz z mocą optyczną.',
      'Przesłuchy liniowe maleją przy większej mocy sygnału.',
      'FWM tłumią włókna G.655 o niezerowej dyspersji.'
    ],
    tip: 'Wyższa moc: ↓ liniowe, ↑ nieliniowe. FWM ograniczają: G.655, niższa moc, nierówny/większy odstęp.',
    relatedRoute: '/teoria/modulacja#q14'
  },

  // =========================================================================
  // 4. PÓŁPRZEWODNIKI — RÓWNOWAGA I NIERÓWNOWAGA TERMODYNAMICZNA
  // =========================================================================
  {
    id: 'semi-fermi-def',
    category: 'polprzewodniki',
    categoryLabel: 'Półprzewodniki (nośniki)',
    tier: 'tier1',
    question: 'Gdzie leży poziom Fermiego \\(E_F\\) (prawdopodobieństwo zajęcia 0,5) w półprzewodniku typu \\(n\\) i \\(p\\)?',
    options: [
      'Typ \\(n\\): przy \\(E_v\\); typ \\(p\\): przy \\(E_c\\)',
      'W obu typach zawsze pośrodku przerwy',
      'W obu typach powyżej pasma przewodnictwa',
      'Typ \\(n\\): blisko \\(E_c\\); typ \\(p\\): blisko \\(E_v\\)'
    ],
    correctIndex: 3,
    explanation: 'Z \\(f_n(E)=\\frac{1}{1+e^{(E-E_F)/kT}}\\) wynika \\(f_n(E_F)=0,5\\). W samoistnym \\(E_F\\) leży pośrodku przerwy, w typie \\(n\\) bliżej dna pasma przewodnictwa \\(E_c\\), w typie \\(p\\) bliżej wierzchołka walencyjnego \\(E_v\\).',
    flashcardFront: 'Poziom Fermiego \\(E_F\\) i rozkład Fermiego–Diraca:',
    flashcardBack: [
      '\\(f_n(E) = \\frac{1}{1+e^{(E-E_F)/kT}}\\); dla \\(E=E_F\\) prawdopodobieństwo = 0,5.',
      'Samoistny: środek przerwy; typ \\(n\\): blisko \\(E_c\\); typ \\(p\\): blisko \\(E_v\\).'
    ],
    tips: [
      'Typ \\(n\\) ma nadmiar elektronów (pasmo przewodnictwa \\(E_c\\)).',
      'Typ \\(p\\) ma nadmiar dziur (pasmo walencyjne \\(E_v\\)).',
      'Samoistny ma \\(E_F\\) dokładnie w środku.'
    ],
    tip: 'f_n(E_F) = 0,5. Typ n → blisko E_c; typ p → blisko E_v; samoistny → środek.',
    relatedRoute: '/teoria/polprzewodniki#q17'
  },
  {
    id: 'semi-boltzmann-cond',
    category: 'polprzewodniki',
    categoryLabel: 'Półprzewodniki (nośniki)',
    tier: 'tier1',
    question: 'Kiedy stosuje się rozkład Boltzmanna zamiast Fermiego–Diraca (dla typu \\(n\\))?',
    options: [
      'Gdy \\(|E_F - E_c| \\ge 2kT\\)',
      'Gdy \\(|E_F - E_c| < 2kT\\)',
      'Tylko dla \\(T = 0\\ \\mathrm{K}\\)',
      'Tylko powyżej \\(450\\ \\mathrm{K}\\)'
    ],
    correctIndex: 0,
    explanation: 'Statystykę Fermiego–Diraca stosujemy dla półprzewodników zdegenerowanych (dużo domieszek), a Boltzmanna (\\(n=N_c e^{(E_F-E_c)/kT}\\)), gdy \\(|E_F-E_c|\\ge 2kT\\) (typ \\(n\\)) lub \\(|E_v-E_F|\\ge 2kT\\) (typ \\(p\\)).',
    flashcardFront: 'Fermi–Dirac vs Boltzmann (warunek):',
    flashcardBack: [
      'Fermi–Dirac: półprzewodniki zdegenerowane (duża koncentracja domieszek).',
      'Boltzmann: \\(|E_F-E_c|\\ge 2kT\\) (typ \\(n\\)) lub \\(|E_v-E_F|\\ge 2kT\\) (typ \\(p\\)).',
      'Wzory: \\(n = N_c e^{(E_F-E_c)/kT}\\), \\(p = N_v e^{(E_v-E_F)/kT}\\).'
    ],
    tips: [
      'Dużo domieszek (zdegenerowany) = Fermi–Dirac.',
      'Próg z podręcznika dla Boltzmanna to \\(\\ge 2kT\\).',
      'Wtedy można pominąć „1” w mianowniku.'
    ],
    tip: 'Zdegenerowane → Fermi–Dirac; |E_F-E_c| ≥ 2kT → Boltzmann.',
    relatedRoute: '/teoria/polprzewodniki#q17'
  },
  {
    id: 'semi-mass-action',
    category: 'polprzewodniki',
    categoryLabel: 'Półprzewodniki (nośniki)',
    tier: 'tier1',
    question: 'Co zachodzi dla iloczynu koncentracji \\(n\\cdot p\\) w równowadze w stałej temperaturze?',
    options: [
      'Rośnie proporcjonalnie do domieszek',
      'Wynosi zawsze \\(n_i\\) (bez kwadratu)',
      'Jest stały (\\(n\\cdot p = n_i^2\\)) i nie zależy od domieszkowania',
      'Wynosi zero w półprzewodniku typu \\(n\\)'
    ],
    correctIndex: 2,
    explanation: 'W stanie równowagi termodynamicznej iloczyn \\(n\\cdot p = n_i^2\\) zależy tylko od półprzewodnika i temperatury, a nie od sposobu domieszkowania.',
    flashcardFront: 'Prawo działania mas w równowadze:',
    flashcardBack: [
      '\\(n\\cdot p = n_i^2 = \\mathrm{const}(T)\\).',
      'Iloczyn NIE zależy od sposobu domieszkowania.'
    ],
    tips: [
      'Po prawej stronie stoi kwadrat \\(n_i^2\\).',
      'W iloczynie \\(n\\cdot p\\) poziom \\(E_F\\) się skraca.',
      'Więcej elektronów = proporcjonalnie mniej dziur.'
    ],
    tip: 'W równowadze: n·p = n_i² = const(T).',
    relatedRoute: '/teoria/polprzewodniki#q17'
  },
  {
    id: 'semi-temp-graph',
    category: 'polprzewodniki',
    categoryLabel: 'Półprzewodniki (nośniki)',
    tier: 'tier1',
    question: 'Co dzieje się w środkowym zakresie (150–450 K) wykresu \\(n(T)\\) dla krzemu typu \\(n\\)?',
    options: [
      'Następuje gwałtowna generacja samoistna',
      'Koncentracja jest stała (wszystkie domieszki zjonizowane)',
      'Koncentracja spada do zera',
      'Zaczyna się jonizacja pierwszych domieszek'
    ],
    correctIndex: 1,
    explanation: 'Rys. 6.3 dla krzemu typu \\(n\\): 0–150 K (wzrost — jonizacja domieszek), 150–450 K (stałe \\(n\\) — wszystkie zjonizowane), >450 K (szybki wzrost — generacja samoistna par elektron–dziura).',
    flashcardFront: 'Wykres \\(n(T)\\) dla krzemu typu \\(n\\) (Rys. 6.3):',
    flashcardBack: [
      '0–150 K: szybki wzrost (jonizacja domieszek).',
      '150–450 K: stałe \\(n\\) / plateau (wszystkie domieszki zjonizowane).',
      '> 450 K: szybki wzrost (generacja samoistna przez \\(E_g\\)).'
    ],
    tips: [
      'Granice temperatur dla Si: 150 K i 450 K.',
      'Temperatura pokojowa (~300 K) leży na płaskim plateau.',
      'Powyżej 450 K rusza generacja samoistna.'
    ],
    tip: '0–150 K (jonizacja), 150–450 K (stałe n), >450 K (samoistna).',
    relatedRoute: '/teoria/polprzewodniki#q17'
  },
  {
    id: 'semi-noneq-inj-ext',
    category: 'polprzewodniki',
    categoryLabel: 'Półprzewodniki (nośniki)',
    tier: 'tier1',
    question: 'Który warunek odpowiada INIEKCJI, a który EKSTRAKCJI nośników w nierównowadze?',
    options: [
      'Iniekcja: \\(np < n_i^2\\); ekstrakcja: \\(np > n_i^2\\)',
      'Oba zjawiska spełniają \\(np = n_i^2\\)',
      'Iniekcja: \\(np > n_i^2\\); ekstrakcja nie istnieje',
      'Iniekcja: \\(np > n_i^2\\); ekstrakcja: \\(np < n_i^2\\)'
    ],
    correctIndex: 3,
    explanation: 'Nierównowagę (\\(np\\ne n_i^2\\)) wywołuje promieniowanie (światło, X) lub przepływ prądu: \\(np > n_i^2\\) to wstrzykiwanie (iniekcja), a \\(np < n_i^2\\) to wyciąganie nośników (ekstrakcja).',
    flashcardFront: 'Stan nierównowagi (\\(np \\ne n_i^2\\)):',
    flashcardBack: [
      'Przyczyny: światło / promieniowanie X lub prąd (złącze p–n).',
      '\\(np > n_i^2\\): INIEKCJA (wstrzykiwanie nośników).',
      '\\(np < n_i^2\\): EKSTRAKCJA (wyciąganie nośników).'
    ],
    tips: [
      'Iniekcja = wstrzyknięcie = nadmiar (\\(>\\)).',
      'Ekstrakcja = wyciągnięcie = niedobór (\\(<\\)).',
      'Stan nierównowagi obejmuje oba przypadki!'
    ],
    tip: 'Iniekcja: np > n_i²; ekstrakcja: np < n_i².',
    relatedRoute: '/teoria/polprzewodniki#q18'
  },
  {
    id: 'semi-gen-rec-tau',
    category: 'polprzewodniki',
    categoryLabel: 'Półprzewodniki (nośniki)',
    tier: 'tier1',
    question: 'Jak definiuje się czas życia nośników mniejszościowych i drogę dyfuzyjną?',
    options: [
      'Czas / odległość \\(e\\)-krotnego spadku nadmiaru (o ok. 63%)',
      'Czas / odległość spadku nadmiaru o dokładnie 50%',
      'Czas / odległość całkowitego zaniku do zera',
      'Czas / odległość wzrostu koncentracji 2-krotnie'
    ],
    correctIndex: 0,
    explanation: 'Przy powrocie do równowagi czas życia i droga dyfuzyjna to czas/odległość \\(e\\)-krotnego spadku nośników nadmiarowych (~63%). W Si/Ge rekombinacja daje ciepło, w GaAs światło; rekombinacja pośrednia (2 etapy) skraca czas życia.',
    flashcardFront: 'Rekombinacja, pułapkowanie, czas życia i droga dyfuzyjna:',
    flashcardBack: [
      'Bezpośrednia: Si/Ge \\(\\to\\) ciepło, GaAs \\(\\to\\) światło; Pośrednia (2 etapy): krótszy czas życia.',
      'Pułapkowanie: schwytany nośnik wraca do tego samego pasma (bez rekombinacji).',
      'Czas życia i droga dyfuzyjna: czas / odległość \\(e\\)-krotnego spadku nadmiaru (~63%).'
    ],
    tips: [
      'Zanik wykładniczy definiuje podstawa \\(e\\).',
      '\\(1 - 1/e \\approx 63\\%\\) spadku.',
      'Rekombinacja pośrednia przez centrum skraca czas życia.'
    ],
    tip: 'Czas życia i droga dyfuzyjna = spadek e-krotny (~63%). GaAs→światło, Si/Ge→ciepło.',
    relatedRoute: '/teoria/polprzewodniki#q18'
  },

  // =========================================================================
  // 5. TRANZYSTORY (BJT, FET), DYSKI OPTYCZNE, MAGNETOREZYSTANCJA
  // =========================================================================
  {
    id: 'mem-bjt-bias',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Jak spolaryzowane są złącza tranzystora bipolarnego (BJT) w stanie aktywnym?',
    options: [
      'B–E zaporowo, B–C w przewodzeniu',
      'Oba złącza w kierunku przewodzenia',
      'B–E w przewodzeniu, B–C zaporowo',
      'Oba złącza zaporowo'
    ],
    correctIndex: 2,
    explanation: 'W BJT (E, B, C; n–p–n lub p–n–p) złącze B–E polaryzujemy w przewodzeniu, a B–C zaporowo. Baza musi być cienka (czas rekombinacji \\(\\gg\\) czas dyfuzji), by nośniki dotarły do kolektora.',
    flashcardFront: 'Tranzystor bipolarny (BJT): budowa i polaryzacja:',
    flashcardBack: [
      '2 przeciwne złącza (n–p–n lub p–n–p); E i C ten sam typ, B przeciwny.',
      'Stan aktywny: B–E w PRZEWODZENIU, B–C ZAPOROWO.',
      'Cienka baza: czas rekombinacji \\(\\gg\\) czas dyfuzji przez bazę.'
    ],
    tips: [
      'Wejście (emiter–baza) musi być otwarte.',
      'Wyjście (baza–kolektor) jest zaporowe i ściąga nośniki.',
      'Cienka baza minimalizuje rekombinację w bazie.'
    ],
    tip: 'BJT aktywny: B–E przewodzi, B–C zaporowo; cienka baza.',
    relatedRoute: '/teoria/pamieci-nosniki#q22'
  },
  {
    id: 'mem-bjt-formulas',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Które wzory opisują prądy i wzmocnienie prądowe \\(\\beta\\) tranzystora BJT?',
    options: [
      '\\(I_C = I_E + I_B\\), \\(\\beta = I_B/I_C\\)',
      '\\(I_E = I_C + I_B\\), \\(\\beta = I_C/I_B\\) (~100)',
      '\\(I_B = I_E + I_C\\), \\(\\beta = I_C\\cdot I_B\\)',
      '\\(I_E = I_C + I_B\\), \\(\\beta = I_E/I_C\\) (~100)'
    ],
    correctIndex: 1,
    explanation: 'Prąd emitera to suma prądu kolektora i bazy (\\(I_E = I_C + I_B\\)), a \\(\\beta = I_C/I_B\\) wynosi zwykle ok. 100. Na \\(I_C(U_{CE})\\) krzywe są niemal poziome (\\(I_C\\) zależy od \\(I_B\\), słabo od \\(U_{CE}\\)).',
    flashcardFront: 'Wzory i charakterystyki BJT (Rys. 7.3):',
    flashcardBack: [
      '\\(I_E = I_C + I_B\\); \\(\\beta = \\frac{I_C}{I_B}\\) (zwykle ok. 100).',
      '\\(I_C(U_{CE})\\): niemal poziome linie dla stałych \\(I_B\\) (\\(I_C\\) zależy od \\(I_B\\), słabo od \\(U_{CE}\\)).'
    ],
    tips: [
      'Największym prądem jest prąd emitera \\(I_E\\).',
      '\\(I_C\\) jest ok. 100× większy od \\(I_B\\).',
      'Krzywe wyjściowe \\(I_C(U_{CE})\\) są prawie poziome.'
    ],
    tip: 'I_E = I_C + I_B, β = I_C/I_B (~100).',
    relatedRoute: '/teoria/pamieci-nosniki#q22'
  },
  {
    id: 'mem-bjt-potential',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Jak \\(U_{BE}\\) (przewodzenie) i \\(U_{CE}\\) zmieniają bariery potencjału \\(\\Phi\\) w złączu p–n–p (Rys. 7.2)?',
    options: [
      'E–B rośnie (\\(\\Phi+U_{BE}\\)), B–C rośnie (\\(\\Phi+U_{CE}\\))',
      'E–B rośnie (\\(\\Phi+U_{BE}\\)), B–C maleje (\\(\\Phi-U_{CE}\\))',
      'E–B i B–C pozostają równe \\(\\Phi\\)',
      'E–B maleje (\\(\\Phi-U_{BE}\\)), B–C rośnie (\\(\\Phi+U_{CE}\\))'
    ],
    correctIndex: 3,
    explanation: 'Napięcie przewodzące \\(U_{BE}\\) obniża barierę emiter–baza do \\(\\Phi-U_{BE}\\), a napięcie \\(U_{CE}\\) podnosi barierę kolektora do \\(\\Phi+U_{CE}\\).',
    flashcardFront: 'Wykres potencjału w BJT p–n–p (Rys. 7.2):',
    flashcardBack: [
      'Bez polaryzacji: symetryczne bariery \\(\\Phi\\).',
      'Z \\(U_{CE}\\) i przewodzącym \\(U_{BE}\\): E–B spada do \\(\\Phi - U_{BE}\\), B–C rośnie do \\(\\Phi + U_{CE}\\).'
    ],
    tips: [
      'Przewodzenie obniża barierę (\\(\\Phi - U_{BE}\\)).',
      'Zaporowe \\(U_{CE}\\) podnosi barierę (\\(\\Phi + U_{CE}\\)).',
      'To 3 rysunki potencjału z podręcznika (Rys. 7.2).'
    ],
    tip: 'E–B: Φ - U_BE; B–C: Φ + U_CE.',
    relatedRoute: '/teoria/pamieci-nosniki#q22'
  },
  {
    id: 'mem-fet-mosfet',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Co zachodzi w tranzystorze MOSFET, gdy napięcie drenu zrówna się z napięciem bramki (\\(U_{DS} = U_{GS}\\))?',
    options: [
      'Kanał przy drenie zanika i następuje nasycenie prądu \\(I_D\\)',
      'Kanał rozszerza się maksymalnie i prąd rośnie liniowo',
      'Przez warstwę izolatora zaczyna płynąć duży prąd bramki',
      'Tranzystor całkowicie się wyłącza (\\(I_D = 0\\))'
    ],
    correctIndex: 0,
    explanation: 'W MOSFET izolator blokuje prąd bramki; \\(U_{GS}>0\\) tworzy warstwę inwersyjną, a dla \\(U_{DS}=U_{GS}\\) kanał przy drenie zanika i zaczyna się obszar nasycenia (\\(I_D = \\mathrm{const}\\)).',
    flashcardFront: 'Tranzystor MOSFET: zasada działania i \\(I_D(U_{DS})\\):',
    flashcardBack: [
      'Elektrody: S, D, G (izolowana bramka \\(\\Rightarrow I_G = 0\\)).',
      '\\(U_{GS}>0\\) tworzy warstwę inwersyjną; dla \\(U_{DS}=U_{GS}\\) kanał przy drenie zanika \\(\\Rightarrow\\) nasycenie.',
      '\\(I_D(U_{DS})\\): obszar nienasycenia (\\(I_D\\propto U_{DS}\\)) i nasycenia (\\(I_D=\\mathrm{const}\\)).'
    ],
    tips: [
      'Wzrost \\(U_{DS}\\) zwęża kanał od strony drenu.',
      'Przy \\(U_{DS}=U_{GS}\\) kanał przy drenie zanika.',
      'Powyżej tej granicy prąd \\(I_D\\) pozostaje stały (nasycenie).'
    ],
    tip: 'MOSFET: U_GS>0 → warstwa inwersyjna; U_DS=U_GS → zanik kanału i nasycenie.',
    relatedRoute: '/teoria/pamieci-nosniki#q23'
  },
  {
    id: 'mem-fet-vs-bjt',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Która cecha jest przewagą tranzystora polowego (FET) nad bipolarnym (BJT) wg Tabeli 7.1?',
    options: [
      'Wyższa transkonduktancja (1000 mA/V)',
      'Sterowanie prądowe i zasilanie ciągłe',
      'Sterowanie napięciowe i zasilanie tylko przy przełączaniu',
      'Niezależność transkonduktancji od geometrii'
    ],
    correctIndex: 2,
    explanation: 'FET ma sterowanie napięciowe, bardzo dużą impedancję wejściową i pobiera zasilanie tylko podczas przełączania (BJT: sterowanie prądowe, zasilanie ciągłe, ale wyższa transkonduktancja 1000 vs 5 mA/V).',
    flashcardFront: 'FET vs BJT (Tabela 7.1, str. 63):',
    flashcardBack: [
      'FET: sterowanie napięciowe, zasilanie tylko przy przełączaniu, ogromna \\(Z_{we}\\), \\(g_m \\approx 5\\ \\mathrm{mA/V}\\).',
      'BJT: sterowanie prądowe, zasilanie ciągłe, \\(g_m \\approx 1000\\ \\mathrm{mA/V}\\) (niezależna od geometrii).'
    ],
    tips: [
      'FET pobiera prąd tylko w momencie przełączania.',
      'Wyższe \\(g_m\\) (1000 mA/V) ma BJT, nie FET.',
      'FET ma bardzo dużą impedancję wejściową.'
    ],
    tip: 'Przewaga FET: sterowanie napięciowe, zasilanie tylko przy przełączaniu, ogromna Z_we.',
    relatedRoute: '/teoria/pamieci-nosniki#q23'
  },
  {
    id: 'mem-fet-materials',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Jaka jest granica długości bramki dla krzemu i jakie materiały stosuje się poniżej niej (2025 L1 B)?',
    options: [
      '0,34 nm; poniżej: german i cyna',
      '5 nm; poniżej: \\(\\mathrm{MoS_2}\\), nanorurki C, grafen',
      '50 nm; poniżej: miedź i złoto',
      '100 nm; poniżej: krzem i bor'
    ],
    correctIndex: 1,
    explanation: 'Granica krzemu to 5 nm (zjawiska kwantowe, limit fotolitografii); poniżej stosuje się \\(\\mathrm{MoS_2}\\), nanorurki węglowe i grafen (0,34 nm w 2022 r.). Prawo Moore’a: 2× co 18 mies. (Hopper GH100: 80 mld); 3D Tri-gate: bramka z 3 stron.',
    flashcardFront: 'Miniaturyzacja, prawo Moore’a i materiały (2025 L1 B):',
    flashcardBack: [
      'Prawo Moore’a: 2× złożoność co 18 mies. (NVIDIA Hopper GH100: 80 mld tranzystorów).',
      '3D Tri-gate: bramki z 3 stron \\(\\Rightarrow\\) wyższa wydajność, mniejsze straty.',
      'Limit Si = 5 nm; poniżej: \\(\\mathrm{MoS_2}\\), nanorurki węglowe, grafen (0,34 nm).'
    ],
    tips: [
      'Minimalna długość bramki w krzemie to 5 nm.',
      'Rekord z grafenem i \\(\\mathrm{MoS_2}\\) to 0,34 nm.',
      'Hopper GH100 ma 80 mld tranzystorów.'
    ],
    tip: 'Limit Si = 5 nm → MoS₂, nanorurki węglowe, grafen (0,34 nm). Hopper: 80 mld.',
    relatedRoute: '/teoria/pamieci-nosniki#q23'
  },
  {
    id: 'mem-cd-pit-depth',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Jaka jest głębokość pitu na płycie CD (w poliwęglanie \\(n=1,55\\), laser 780 nm)?',
    options: [
      '\\(\\lambda\\) (~500 nm)',
      '\\(\\lambda/2\\) (~250 nm)',
      '\\(\\lambda/8\\) (~62 nm)',
      '\\(\\lambda/4\\) (~125 nm)'
    ],
    correctIndex: 3,
    explanation: 'Laser 780 nm ma w poliwęglanie ~500 nm; pit o głębokości \\(\\lambda/4 \\approx 125\\ \\mathrm{nm}\\) daje różnicę dróg \\(\\lambda/4 + \\lambda/4 = \\lambda/2\\) (przeciwfaza i wygaszenie). Wiązka zwęża się z 800 \\(\\mu\\mathrm{m}\\) do 1,7 \\(\\mu\\mathrm{m}\\) (odporność na rysy).',
    flashcardFront: 'Odczyt CD: głębokość pitu i odporność na rysy:',
    flashcardBack: [
      'Laser 780 nm \\(\\to\\) ~500 nm w poliwęglanie (\\(n=1,55\\), grubość 1,2 mm; lakier 30 \\(\\mu\\mathrm{m}\\)).',
      'Głębokość pitu = \\(\\lambda/4 \\approx 125\\ \\mathrm{nm} \\Rightarrow\\) różnica dróg \\(\\lambda/2 \\Rightarrow\\) wygaszenie.',
      'Wiązka: 800 \\(\\mu\\mathrm{m}\\) na wierzchu \\(\\to\\) 1,7 \\(\\mu\\mathrm{m}\\) na warstwie odbijającej.'
    ],
    tips: [
      'Światło idzie w dół pitu i wraca (×2).',
      'Aby różnica dróg wyniosła \\(\\lambda/2\\), pit ma głębokość \\(\\lambda/4\\).',
      '\\(500\\ \\mathrm{nm} / 4 = 125\\ \\mathrm{nm}\\).'
    ],
    tip: 'Pit = λ/4 (~125 nm w poliwęglanie) → różnica dróg λ/2 → wygaszenie.',
    relatedRoute: '/teoria/pamieci-nosniki#q25'
  },
  {
    id: 'mem-cd-bit-coding',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Jak na płycie CD koduje się logiczne „1” i „0” (Rys. 8.8)?',
    options: [
      'Zmiana pit \\(\\leftrightarrow\\) land = „1”, brak zmiany = „0”',
      'Pit = „1”, land = „0”',
      'Land = „1”, pit = „0”',
      'Dwa pity = „1”, dwa landy = „0”'
    ],
    correctIndex: 0,
    explanation: 'Każde przejście między pitem a landem (zmiana poziomu mocy na detektorze) to logiczne „1”, a stały wysoki lub niski poziom (brak zmiany) to logiczne „0”.',
    flashcardFront: 'Kodowanie bitów na płycie CD (Rys. 8.8):',
    flashcardBack: [
      'Przejście pit \\(\\leftrightarrow\\) land (zmiana sygnału) = logiczne „1”.',
      'Brak zmiany (stały poziom na picie lub landzie) = logiczne „0”.'
    ],
    tips: [
      'To NIE jest „pit = 1, land = 0”!',
      'Jedynkę koduje krawędź (zmiana).',
      'Stały sygnał to ciąg zer.'
    ],
    tip: 'CD: zmiana pit↔land = „1”, brak zmiany = „0”.',
    relatedRoute: '/teoria/pamieci-nosniki#q25'
  },
  {
    id: 'mem-cd-drive-speed',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Jak zmieniają się prędkości odczytu płyty CD (ścieżka spiralna, wobble 22,05 kHz)?',
    options: [
      'Stałe 500 obr./min, zmienna prędkość liniowa',
      'Stałe 200 obr./min, stała prędkość liniowa',
      'Stała prędkość liniowa (1,25 m/s), zmienne obroty (500–200 obr./min)',
      'Obie prędkości rosną od środka ku krawędzi'
    ],
    correctIndex: 2,
    explanation: 'Aby utrzymać stałą prędkość liniową odczytu 1,25 m/s na spirali, obroty spadają z 500 do 200 obr./min. W głowicy wiązkę powrotną do fotodiod kieruje zwierciadło półprzepuszczalne (układ światłodzielący).',
    flashcardFront: 'Prędkość płyty i układ optyczny CD (Rys. 8.7):',
    flashcardBack: [
      'Stała prędkość liniowa 1,25 m/s \\(\\Rightarrow\\) zmienne obroty 500–200 obr./min (wobble 22,05 kHz).',
      'Tor: laser \\(\\to\\) siatka \\(\\to\\) kolimująca \\(\\to\\) układ światłodzielący \\(\\to\\) ćwierćfalówka \\(\\to\\) ogniskująca \\(\\to\\) detektor.'
    ],
    tips: [
      'Prędkość liniowa odczytu musi być stała (1,25 m/s).',
      'Na małym promieniu płyta kręci się szybciej (500 obr./min).',
      'Do detektora wiązkę kieruje układ polaryzujący światłodzielący.'
    ],
    tip: 'CD: stałe v = 1,25 m/s → 500–200 obr./min (wobble 22,05 kHz).',
    relatedRoute: '/teoria/pamieci-nosniki#q25'
  },
  {
    id: 'mem-cdrw-phase',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Jaka przemiana zachodzi w CD-RW podczas ZAPISU i KASOWANIA?',
    options: [
      'Zapis: amorficzna \\(\\to\\) krystaliczna; kasowanie odwrotnie',
      'Zapis: krystaliczna \\(\\to\\) amorficzna; kasowanie odwrotnie',
      'Przemagnesowanie powyżej temperatury Curie',
      'Trwałe wypalenie barwnika bez kasowania'
    ],
    correctIndex: 1,
    explanation: 'Stan amorficzny (zapis, szybkie chłodzenie) rozprasza światło (niższe odbicie); stan krystaliczny (kasowanie/wyżarzanie >200°C) silnie odbija; odczyt używa \\(\\le 3\\ \\mathrm{mW}\\). Warstwy dielektryczne odprowadzają ciepło (~1000 cykli).',
    flashcardFront: 'Płyty CD-RW (zmiana fazy, str. 68–69):',
    flashcardBack: [
      'Stop \\(\\mathrm{Ag-In-Sb_2-Te}\\) + warstwy dielektryczne (odprowadzają ciepło; ~1000 cykli).',
      'Zapis (15 mW, 500–700°C + szybkie chłodzenie) \\(\\to\\) AMORFICZNY (niskie odbicie).',
      'Kasowanie (>200°C, wyżarzanie) \\(\\to\\) KRYSTALICZNY (wysokie odbicie); odczyt: \\(\\le 3\\ \\mathrm{mW}\\).'
    ],
    tips: [
      'Szybkie schłodzenie stopionego stopu zamraża stan amorficzny.',
      'Wyżarzanie (>200°C) przywraca porządek krystaliczny.',
      'Moce: 15 mW zapis, \\(\\le 3\\ \\mathrm{mW}\\) odczyt.'
    ],
    tip: 'CD-RW: zapis (15 mW, 500–700°C) → amorficzny; kasowanie (>200°C) → krystaliczny; odczyt ≤3 mW.',
    relatedRoute: '/teoria/pamieci-nosniki#q25'
  },
  {
    id: 'mem-cd-dvd-bd',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Który zestaw długości fal lasera dla CD / DVD / Blu-ray jest poprawny?',
    options: [
      '650 nm / 780 nm / 405 nm',
      '850 nm / 1310 nm / 1550 nm',
      '780 nm / 500 nm / 125 nm',
      '780 nm / 635–650 nm / 405 nm'
    ],
    correctIndex: 3,
    explanation: 'Krótsza fala pozwala skupić mniejszą plamkę: CD 780 nm (odstęp 1,6 \\(\\mu\\mathrm{m}\\)), DVD 635–650 nm (0,74 \\(\\mu\\mathrm{m}\\), 2 warstwy/2 strony: 4,7–17 GB), Blu-ray 405 nm (do 16 warstw, do 400 GB).',
    flashcardFront: 'CD vs DVD vs Blu-ray (parametry, str. 73–74):',
    flashcardBack: [
      'CD: 780 nm, odstęp ścieżek 1,6 \\(\\mu\\mathrm{m}\\), min. pit 0,83 \\(\\mu\\mathrm{m}\\).',
      'DVD: 635–650 nm, odstęp 0,74 \\(\\mu\\mathrm{m}\\), min. pit 0,4 \\(\\mu\\mathrm{m}\\) (4,7–17 GB).',
      'Blu-ray: 405 nm (niebieski laser), do 16 warstw (do 400 GB).'
    ],
    tips: [
      'Im nowszy standard, tym krótsza długość fali.',
      'CD = podczerwień (780), DVD = czerwień (650), BD = niebieski (405).',
      'Odstęp ścieżek spada z 1,6 \\(\\mu\\mathrm{m}\\) (CD) do 0,74 \\(\\mu\\mathrm{m}\\) (DVD).'
    ],
    tip: 'CD: 780 nm (1,6 μm) | DVD: 635–650 nm (0,74 μm) | BD: 405 nm (do 16 warstw).',
    relatedRoute: '/teoria/pamieci-nosniki#q25'
  },
  {
    id: 'mem-mr-gmr',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Z czego zbudowana jest struktura GMR (gigantyczna magnetorezystancja)?',
    options: [
      'Warstwy ferromagnetyczne i przewodzące nieferromagnetyczne',
      'Pojedyncza gruba warstwa czystej miedzi',
      'Złącze p–n w krzemie domieszkowanym borem',
      'Warstwa poliwęglanu i stopu \\(\\mathrm{Ag-In-Sb_2-Te}\\)'
    ],
    correctIndex: 0,
    explanation: 'W zjawisku Gaussa (MR) pole B zakrzywia tor cząstki i wydłuża drogę \\(\\Rightarrow\\) wzrost oporu. W GMR pole zmienia orientację momentów nanowarstw ferromagnetycznych (\\(\\uparrow\\uparrow\\) mały opór, \\(\\uparrow\\downarrow\\) duży opór; zmiana o kilkadziesiąt %, czuła na temperaturę).',
    flashcardFront: 'Magnetorezystancja (MR) vs GMR (str. 79–80):',
    flashcardBack: [
      'MR (zjawisko Gaussa): pole B zakrzywia tor elektronu \\(\\Rightarrow\\) dłuższa droga \\(\\Rightarrow\\) wzrost oporu.',
      'GMR: warstwy ferromagnetyczne oddzielone przewodzącym niemagnetykiem; zmiana orientacji momentów daje zmianę oporu o kilkadziesiąt % (czuła na temperaturę).'
    ],
    tips: [
      'MR = dłuższa zakrzywiona droga cząstki = większy opór.',
      'GMR = układ wielowarstwowy ferro / niemagnetyk / ferro.',
      'W GMR efekt sięga kilkudziesięciu procent już przy słabych polach.'
    ],
    tip: 'MR: zakrzywienie toru → wzrost oporu. GMR: nanowarstwy ferro/niemagnetyk → zmiana o kilkadziesiąt %.',
    relatedRoute: '/teoria/pamieci-nosniki#q28'
  },
  {
    id: 'mem-gmr-head-cmr',
    category: 'pamieci',
    categoryLabel: 'Tranzystory, CD i GMR',
    tier: 'tier1',
    question: 'Czym różni się kolosalna magnetorezystancja (CMR) od GMR (2026 Wrzesień B)?',
    options: [
      'Działa w temp. pokojowej w głowicach HDD',
      'Daje zmianę oporu mniejszą niż GMR (~1%)',
      'Manganity, zmiana o tysiące %, silne pola i niskie temp.',
      'Jest identyczna z GMR i występuje w miedzi'
    ],
    correctIndex: 2,
    explanation: 'GMR (nanowarstwy metali, kilkadziesiąt %, temp. pokojowa) działa w głowicach HDD (miękki ferromagnetyk ∥ + twardy ⊥, ścianki N–N/S–S, do 100 GB/cm²), MRAM i czujnikach ABS. CMR występuje w manganitach/perowskitach (tysiące %), lecz wymaga silnych pól i niskich temperatur.',
    flashcardFront: 'Głowica HDD (GMR) oraz kolosalna MR (CMR):',
    flashcardBack: [
      'Głowica GMR: miękki ferromagnetyk (∥) + twardy (⊥); ścianki N–N / S–S zmieniają opór i prąd.',
      'Granica gęstości: ~100 GB/cm² (domeny \\(\\approx\\) ścianki). Zastosowania: HDD, MRAM, ABS.',
      'CMR: manganity (perowskity), zmiana o tysiące %, wymaga silnych pól i niskich temperatur.'
    ],
    tips: [
      'Słowa klucze dla CMR: manganity/perowskity, tysiące %, niskie temperatury.',
      'Głowice HDD wykorzystują GMR (działa w temp. pokojowej).',
      'Granica gęstości z podręcznika to 100 GB/cm².'
    ],
    tip: 'Głowica GMR: miękki (∥) + twardy (⊥), do 100 GB/cm². CMR: manganity, tysiące %, silne pola/niskie temp.',
    relatedRoute: '/teoria/pamieci-nosniki#q28'
  },

  // =========================================================================
  // 6. ZADANIA I WZORY EGZAMINACYJNE
  // =========================================================================
  {
    id: 'math-db-rules',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier1',
    question: 'Ile w dBm wynosi 40 mW i 80 mW, a ile dB oznacza spadek mocy 16-krotny?',
    options: [
      '40 dBm, 80 dBm i 16 dB',
      '16 dBm, 19 dBm i 12 dB',
      '13 dBm, 18 dBm i 8 dB',
      '26 dBm, 29 dBm i 4 dB'
    ],
    correctIndex: 1,
    explanation: '\\(1\\ \\mathrm{mW}=0\\ \\mathrm{dBm}\\), \\(\\times 2 = +3\\ \\mathrm{dB}\\), \\(\\times 10 = +10\\ \\mathrm{dB}\\): \\(40=10\\cdot 2^2 \\Rightarrow 16\\ \\mathrm{dBm}\\), \\(80=10\\cdot 2^3 \\Rightarrow 19\\ \\mathrm{dBm}\\), \\(16=2^4 \\Rightarrow 4\\cdot 3 = 12\\ \\mathrm{dB}\\) (a \\(50\\ \\mathrm{mW} \\approx 17\\ \\mathrm{dBm}\\)).',
    flashcardFront: 'Przeliczanie mW \\(\\leftrightarrow\\) dBm i dB w pamięci:',
    flashcardBack: [
      '\\(\\pm 3\\ \\mathrm{dB} \\approx \\times 2 / \\div 2\\); \\(\\pm 10\\ \\mathrm{dB} = \\times 10 / \\div 10\\); \\(1\\ \\mathrm{mW} = 0\\ \\mathrm{dBm}\\).',
      '40 mW \\(\\approx\\) 16 dBm; 50 mW \\(\\approx\\) 17 dBm; 80 mW \\(\\approx\\) 19 dBm.',
      'Spadek 16× (\\(2^4\\)) = 12 dB; 1000× (\\(10^3\\)) = 30 dB.'
    ],
    tips: [
      '\\(40 = 10 \\cdot 2 \\cdot 2 \\Rightarrow 10 + 3 + 3 = 16\\ \\mathrm{dBm}\\).',
      '\\(80 = 40 \\cdot 2 \\Rightarrow 16 + 3 = 19\\ \\mathrm{dBm}\\).',
      '\\(16 = 2^4 \\Rightarrow 4 \\cdot 3 = 12\\ \\mathrm{dB}\\).'
    ],
    tip: '40 mW ≈ 16 dBm, 50 mW ≈ 17 dBm, 80 mW ≈ 19 dBm; 16× = 12 dB.',
    relatedRoute: '/egzaminy?year=2025&term=Wrzesien&group=A'
  },
  {
    id: 'math-dcf-symbol',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier1',
    question: 'Który wzór daje maksymalny zasięg \\(L_{SMF}\\) przy pełnej kompensacji włóknem DCF?',
    options: [
      '\\(L_{SMF} = \\frac{P_S - P_R - P_C - P_m}{\\alpha_{SMF} + \\alpha_{DCF}}\\)',
      '\\(L_{SMF} = \\frac{P_S - P_R - P_C - P_m}{\\alpha_{SMF} - \\alpha_{DCF}\\frac{|D_{SMF}|}{|D_{DCF}|}}\\)',
      '\\(L_{SMF} = \\frac{P_S + P_R}{\\alpha_{SMF}D_{SMF} + \\alpha_{DCF}D_{DCF}}\\)',
      '\\(L_{SMF} = \\frac{P_S - P_R - P_C - P_m}{\\alpha_{SMF} + \\alpha_{DCF}\\frac{|D_{SMF}|}{|D_{DCF}|}}\\)'
    ],
    correctIndex: 3,
    explanation: 'Podstawiając \\(L_{DCF}=L_{SMF}\\frac{|D_{SMF}|}{|D_{DCF}|}\\) do budżetu mocy, oba tłumienia sumują się w mianowniku. DCF nie wydłuża zasięgu geograficznego.',
    flashcardFront: 'Zasięg \\(L_{SMF}\\) na symbolach z kompensacją DCF:',
    flashcardBack: [
      '\\(L_{DCF} = -L_{SMF}\\frac{D_{SMF}}{D_{DCF}} = L_{SMF}\\frac{|D_{SMF}|}{|D_{DCF}|}\\).',
      '\\(L_{SMF} = \\frac{P_S - P_R - P_C - P_m}{\\alpha_{SMF} + \\alpha_{DCF}\\frac{|D_{SMF}|}{|D_{DCF}|}}\\) (DCF nie zwiększa odległości geograficznej!).'
    ],
    tips: [
      '\\(D_{DCF} < 0\\), więc w mianowniku zawsze wychodzi PLUS.',
      'Najpierw wyraź \\(L_{DCF}\\) przez \\(L_{SMF}\\).',
      'Bez złączy i marginesu licznik to samo \\(P_S - P_R\\).'
    ],
    tip: 'L_SMF = (P_S - P_R - P_C - P_m) / (α_SMF + α_DCF·|D_SMF/D_DCF|).',
    relatedRoute: '/egzaminy?year=2026&term=L1&group=B'
  },
  {
    id: 'math-dcf-2025',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier1',
    question: '2025 Wrzesień A: \\(P_S=7\\ \\mathrm{dBm}\\), \\(P_R\\) 16× mniejsze, 2 złącza (po 1 dB), \\(\\alpha_{SMF}=0,2\\), \\(D_{SMF}=10\\), \\(D_{DCF}=-100\\), \\(\\alpha_{DCF}=0,5\\). Ile wynosi \\(L_{SMF}\\)?',
    options: [
      '40 km (i 4 km DCF)',
      '55 km (i 5,5 km DCF)',
      '50 km (i 5 km DCF)',
      '44 km (SMF + DCF)'
    ],
    correctIndex: 0,
    explanation: 'Bilans: \\(12\\ \\mathrm{dB} - 2\\ \\mathrm{dB} = 10\\ \\mathrm{dB}\\). Mianownik: \\(0,2 + 0,5\\cdot(10/100) = 0,25\\ \\mathrm{dB/km}\\). Zasięg: \\(10 / 0,25 = 40\\ \\mathrm{km}\\) (+ 4 km szpuli DCF w stacji).',
    flashcardFront: 'Zadanie 2025 Wrzesień A (budżet mocy + DCF):',
    flashcardBack: [
      '16× mniej = \\(-12\\ \\mathrm{dB}\\) \\(\\Rightarrow\\) bilans po 2 złączach: \\(12 - 2 = 10\\ \\mathrm{dB}\\).',
      '\\(\\alpha_{ef} = 0,2 + 0,5\\cdot 0,1 = 0,25\\ \\mathrm{dB/km} \\Rightarrow L_{SMF} = 40\\ \\mathrm{km}\\), \\(L_{DCF} = 4\\ \\mathrm{km}\\).'
    ],
    tips: [
      'Odejmij 2 złącza (2 dB): \\(12 - 2 = 10\\ \\mathrm{dB}\\).',
      '\\(\\alpha_{ef} = 0,2 + 0,05 = 0,25\\ \\mathrm{dB/km}\\).',
      '\\(10 / 0,25 = 10 \\cdot 4 = 40\\ \\mathrm{km}\\).'
    ],
    tip: '(12 - 2) / (0,2 + 0,5·0,1) = 40 km (+ 4 km DCF).',
    relatedRoute: '/egzaminy?year=2025&term=Wrzesien&group=A'
  },
  {
    id: 'math-wdm-channels',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier1',
    question: 'Lasery przestrajalne 1500–1550 nm, odstęp 25 GHz (2025 Z1 B). Ile wynoszą \\(\\Delta f\\) i liczba kanałów \\(N\\)?',
    options: [
      '50 GHz i 2 kanały',
      '6,45 GHz i 0 kanałów',
      '~6450 GHz i 258–259 kanałów',
      '393,5 THz i 15 740 kanałów'
    ],
    correctIndex: 2,
    explanation: '1500 nm = 200 THz, 1550 nm \\(\\approx\\) 193,55 THz \\(\\Rightarrow \\Delta f \\approx 6450\\ \\mathrm{GHz}\\). \\(N = \\lfloor 6450/25 \\rfloor (+1) = 258\\text{–}259\\) kanałów (dla 12,5 GHz: 516–517).',
    flashcardFront: 'Lasery przestrajalne (1500–1550 nm, zad. 5.5.4):',
    flashcardBack: [
      '1500 nm = 200 THz; 1550 nm \\(\\approx\\) 193,55 THz; 1600 nm = 187,5 THz.',
      '1500–1550 nm \\(\\Rightarrow \\Delta f \\approx 6450\\ \\mathrm{GHz}\\) (1550–1600 nm \\(\\Rightarrow 6050\\ \\mathrm{GHz}\\)).',
      '\\(N = \\lfloor\\Delta f / \\Delta f_{ch}\\rfloor (+1)\\); \\(C_{tot} = N\\cdot B_{ch}\\).'
    ],
    tips: [
      'Przelicz oba końce na THz przez \\(f = c/\\lambda\\).',
      '\\(200 - 193,55 = 6,45\\ \\mathrm{THz} = 6450\\ \\mathrm{GHz}\\).',
      'Dzielenie przez 25 = mnożenie przez 4 i podział przez 100.'
    ],
    tip: '1500–1550 nm → Δf ≈ 6450 GHz → 258–259 kanałów (25 GHz).',
    relatedRoute: '/egzaminy?year=2025&term=Z1&group=B'
  },
  {
    id: 'math-wdm-power',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier1',
    question: 'Jak zadziała zwiększenie mocy lasera w łączu WDM 40 mW / 25 GHz (2025 Z1 B)?',
    options: [
      'Poprawi transmisję, bo zniknie tłumienie',
      'Pogorszy transmisję — nasili dominujące FWM i nieliniowości',
      'Nie będzie miało żadnego wpływu',
      'Zmniejszy liczbę kanałów o połowę'
    ],
    correctIndex: 1,
    explanation: 'Przy 40 mW (+16 dBm) i ciasnym rastrze 12,5–25 GHz dominują FWM/XPM/SRS/SBS — moc trzeba obniżyć. Odwrotnie przy 1 mW i 400 GHz (2026 Wrzesień A): lekki wzrost mocy pomaga aż do progu nieliniowości.',
    flashcardFront: 'Wpływ mocy w zadaniu WDM (40 mW/25 GHz vs 1 mW/400 GHz):',
    flashcardBack: [
      '40 mW + 12,5/25 GHz: dominuje FWM \\(\\Rightarrow\\) wzrost mocy POGARSZA (obniżyć moc).',
      '1 mW + 400 GHz: dominuje tłumienie \\(\\Rightarrow\\) umiarkowany wzrost mocy POMAGA (do progu nieliniowości).'
    ],
    tips: [
      '40 mW na kanał to bardzo dużo (typowo 1–2 mW).',
      'Gęsty raster + duża moc = silne FWM.',
      'Zbyt niska moc spada poniżej czułości odbiornika.'
    ],
    tip: '40 mW + 25 GHz → FWM (wzrost mocy szkodzi); 1 mW + 400 GHz → wzrost mocy pomaga.',
    relatedRoute: '/egzaminy?year=2026&term=Wrzesien&group=A'
  },
  {
    id: 'math-itu-unit',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier1',
    question: '2026 L2 (wykres ITU-R P.676): \\(f\\approx 320\\ \\mathrm{GHz}\\), \\(\\gamma_{\\text{Std}}\\approx 30\\ \\mathrm{dB/km}\\), \\(d=1\\ \\mathrm{m}\\). Ile wynoszą \\(\\lambda\\) i tłumienie \\(A\\)?',
    options: [
      '\\(\\lambda = 1,5\\ \\mathrm{cm}\\), \\(A = 30\\ \\mathrm{dB}\\)',
      '\\(\\lambda \\approx 0,94\\ \\mathrm{mm}\\), \\(A = 30\\ \\mathrm{dB}\\)',
      '\\(\\lambda \\approx 0,94\\ \\mathrm{mm}\\), \\(A = 3\\ \\mathrm{dB}\\)',
      '\\(\\lambda \\approx 0,94\\ \\mathrm{mm}\\), \\(A = 0,03\\ \\mathrm{dB}\\) (pomijalne na 1 m)'
    ],
    correctIndex: 3,
    explanation: 'Wykres jest w [dB/km], więc dla \\(1\\ \\mathrm{m} = 0,001\\ \\mathrm{km}\\) mamy \\(A = 30\\cdot 0,001 = 0,03\\ \\mathrm{dB}\\) (dopiero na 1 km to 30 dB = 1000× spadek). Na krzywej Dry brak pików pary wodnej \\(\\mathrm{H_2O}\\).',
    flashcardFront: 'Wykres ITU-R P.676 (2026 L2 A/B):',
    flashcardBack: [
      'Pik \\(\\mathrm{H_2O}\\) ~320–325 GHz \\(\\Rightarrow \\lambda = c/f \\approx 0,94\\ \\mathrm{mm}\\).',
      'Pułapka jednostek: \\(A = \\gamma[\\mathrm{dB/km}]\\cdot d[\\mathrm{km}]\\) (\\(1\\ \\mathrm{m} = 0,001\\ \\mathrm{km} \\Rightarrow 0,03\\ \\mathrm{dB}\\)).',
      'Dry nie ma pików \\(\\mathrm{H_2O}\\) (22/183/325 GHz); piki \\(\\mathrm{O_2}\\) (60/118 GHz) są na obu.'
    ],
    tips: [
      'Zamień metry na kilometry: \\(1\\ \\mathrm{m} = 0,001\\ \\mathrm{km}\\).',
      '\\(30 \\cdot 0,001 = 0,03\\ \\mathrm{dB}\\).',
      '\\(\\lambda = 3\\cdot 10^8 / (320\\cdot 10^9) \\approx 0,94\\ \\mathrm{mm}\\).'
    ],
    tip: 'λ ≈ 0,94 mm; A = 30 dB/km · 0,001 km = 0,03 dB (Dry bez pików H₂O).',
    relatedRoute: '/egzaminy?year=2026&term=L2&group=A'
  },
  {
    id: 'math-fresnel-gamma',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier2',
    question: 'Dla \\(f=2412\\ \\mathrm{MHz}\\), \\(D=200\\ \\mathrm{m}\\), \\(d_1=d_2=100\\ \\mathrm{m}\\) (2018 Z1 B) ile wynoszą \\(R_1\\) i \\(R_2\\)?',
    options: [
      '\\(R_1 \\approx 2,49\\ \\mathrm{m}\\), \\(R_2 = \\sqrt{2}\\,R_1 \\approx 3,52\\ \\mathrm{m}\\)',
      '\\(R_1 \\approx 2,49\\ \\mathrm{m}\\), \\(R_2 = 2\\,R_1 \\approx 4,98\\ \\mathrm{m}\\)',
      '\\(R_1 \\approx 4,98\\ \\mathrm{m}\\), \\(R_2 \\approx 7,04\\ \\mathrm{m}\\)',
      '\\(R_1 \\approx 24,9\\ \\mathrm{m}\\), \\(R_2 \\approx 35,2\\ \\mathrm{m}\\)'
    ],
    correctIndex: 0,
    explanation: '\\(\\lambda = c/f \\approx 0,124\\ \\mathrm{m}\\); w połowie trasy \\(R_1 = \\frac{1}{2}\\sqrt{\\lambda D} \\approx 2,49\\ \\mathrm{m}\\), a \\(R_2 = \\sqrt{2}\\,R_1 \\approx 3,52\\ \\mathrm{m}\\) (\\(n\\) pod pierwiastkiem!).',
    flashcardFront: 'Obliczanie \\(R_1, R_2\\) strefy Fresnela i \\(\\Gamma\\):',
    flashcardBack: [
      '2,4 GHz \\(\\Rightarrow \\lambda \\approx 0,125\\ \\mathrm{m}\\); \\(R_1 = \\frac{1}{2}\\sqrt{\\lambda D} \\approx 2,5\\ \\mathrm{m}\\).',
      '\\(R_2 = \\sqrt{2}\\,R_1 \\approx 3,5\\ \\mathrm{m}\\) (nie \\(2R_1\\)!).',
      'Efektywność widmowa: \\(\\Gamma = R_b/B\\) (10 Gb/s / 1 GHz = 10 bit/s/Hz).'
    ],
    tips: [
      '\\(0,125 \\cdot 200 = 25 \\Rightarrow \\frac{1}{2}\\sqrt{25} = 2,5\\ \\mathrm{m}\\).',
      'Numer strefy \\(n=2\\) stoi pod pierwiastkiem: \\(\\sqrt{2}\\).',
      '\\(\\sqrt{2} \\approx 1,41\\), więc \\(1,41 \\cdot 2,5 \\approx 3,5\\ \\mathrm{m}\\).'
    ],
    tip: 'R₁ ≈ 2,49 m, R₂ = √2·R₁ ≈ 3,52 m.',
    relatedRoute: '/egzaminy?year=2018&term=Z1&group=B'
  }
  ,
  // =========================================================================
  // 7. OD 2027 — MODUŁY UZUPEŁNIAJĄCE (tłumienie i dyspersja, budżet mocy)
  // =========================================================================
  {
    id: 'm2027-pmd',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier2',
    isNew2027: true,
    question: 'Jak opóźnienie wywołane dyspersją polaryzacyjną (PMD) zależy od długości włókna \\(L\\)?',
    options: [
      'Rośnie liniowo: \\(\\Delta\\tau = D_P L\\)',
      'Rośnie jak pierwiastek: \\(\\Delta\\tau = D_P\\sqrt{L}\\)',
      'Rośnie kwadratowo: \\(\\Delta\\tau = D_P L^2\\)',
      'Nie zależy od długości'
    ],
    correctIndex: 1,
    explanation: 'PMD ma charakter statystyczny (raz się sumuje, raz niweluje), więc rośnie jak \\(\\sqrt{L}\\), a \\(D_P = 0{,}1\\ldots1\\ \\mathrm{ps/\\sqrt{km}}\\).',
    flashcardFront: 'PMD — wzór i typowa wartość \\(D_P\\):',
    flashcardBack: [
      '\\(\\Delta\\tau = D_P\\sqrt{L}\\), \\(D_P = 0{,}1\\ldots1\\ \\mathrm{ps/\\sqrt{km}}\\).',
      'Przyczyna: asymetria włókna (produkcja, naprężenia) → dwa mody \\(HE_{11}\\) mają różne \\(\\beta\\).'
    ],
    tips: ['Efekt ma charakter statystyczny.', 'Jednostka zawiera \\(\\sqrt{\\mathrm{km}}\\).', 'Dyspersja chromatyczna rośnie liniowo, PMD wolniej.'],
    tip: 'Δτ = D_P·√L.',
    relatedRoute: '/teoria/swiatlowody#q10'
  },
  {
    id: 'm2027-fbg-vs-dcf',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier2',
    isNew2027: true,
    question: 'Która cecha dotyczy kompensacji siatką Bragga, a NIE światłowodem DCF?',
    options: [
      'Kompensuje jednocześnie wiele kanałów WDM',
      'Ma duże tłumienie, rosnące z długością kompensowanego odcinka',
      'Jest elementem odbiciowym, wymaga cyrkulatora, a jedna siatka kompensuje jeden laser',
      'Jest sprzedawana na metry'
    ],
    correctIndex: 2,
    explanation: 'Siatka Bragga odbija zadaną długość fali, więc potrzebny jest cyrkulator trzyportowy (≤ 1 dB). Razem tracą ≤ 1,5 dB, ale każdy laser wymaga osobnej siatki.',
    flashcardFront: 'Siatka Bragga vs DCF — wady i zalety:',
    flashcardBack: [
      'FBG: małe straty (≤ 1,5 dB z cyrkulatorem), ale 1 siatka = 1 kanał, nie da się przestroić.',
      'DCF: wiele kanałów naraz, łatwa rozbudowa, ale duże tłumienie.'
    ],
    tips: ['Siatka działa „w odbiciu”.', 'Potrzebny jest element 1→2→3.', 'Myśl o dołączaniu kolejnych laserów.'],
    tip: 'FBG = odbicie + cyrkulator + 1 kanał.',
    relatedRoute: '/teoria/swiatlowody#q11'
  },
  {
    id: 'm2027-ideal-receiver',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier2',
    isNew2027: true,
    question: 'Ile średnio fotonów na bit potrzebuje odbiornik idealny, aby uzyskać \\(BER < 10^{-9}\\)?',
    options: ['1', '10', '200–1000', '6000'],
    correctIndex: 1,
    explanation: 'Z rozkładu Poissona \\(BER = \\tfrac{1}{2}e^{-2\\bar n}\\), więc \\(\\bar n \\approx 10\\). Rzeczywiste odbiorniki (szumy) potrzebują 125–6000 fotonów/bit.',
    flashcardFront: 'Odbiornik idealny — skąd 10 fotonów/bit?',
    flashcardBack: [
      'Poisson: \\(P_1(0)=e^{-n_a}\\), \\(BER=\\tfrac{1}{2}e^{-2\\bar n}<10^{-9}\\Rightarrow\\bar n\\approx 10\\).',
      'Czułość: \\(P_R = \\bar n\\,hf\\,B_0\\).'
    ],
    tips: ['Liczba fotonów ma rozkład Poissona.', 'Błąd = zero fotonów przy nadanej „1”.', '\\(\\ln(5\\cdot10^8)\\approx 20\\).'],
    tip: '10 fotonów/bit (idealnie).',
    relatedRoute: '/teoria/swiatlowody#q12'
  },
  {
    id: 'm2027-reach-bitrate',
    category: 'swiatlowody',
    categoryLabel: 'Światłowody i budżet mocy',
    tier: 'tier2',
    isNew2027: true,
    question: 'Jak zasięg łącza \\(L\\) zależy od przepływności \\(B_0\\) dla dużych \\(B_0\\)?',
    options: [
      'Maleje logarytmicznie (ogranicza tłumienie)',
      'Jest odwrotnie proporcjonalny do \\(B_0\\) (ogranicza dyspersja)',
      'Nie zależy od \\(B_0\\)',
      'Rośnie z \\(B_0\\)'
    ],
    correctIndex: 1,
    explanation: 'Dla małych \\(B_0\\) zasięg ogranicza tłumienie: \\(L = L_0 - \\tfrac{10}{\\alpha}\\log B_0\\). Dla dużych dominuje dyspersja: \\(B_0L = \\mathrm{const}\\), czyli \\(L\\propto 1/B_0\\).',
    flashcardFront: 'Zasięg łącza a przepływność — dwa reżimy:',
    flashcardBack: [
      'Małe \\(B_0\\): tłumienie, \\(L = L_0 - \\frac{10}{\\alpha}\\log B_0\\) (10× \\(B_0\\) → −10/α km).',
      'Duże \\(B_0\\): dyspersja, \\(\\sigma_\\tau \\le \\frac{1}{4B_0}\\Rightarrow B_0L=\\mathrm{const}\\).'
    ],
    tips: ['Są dwa kryteria: mocy i szerokości impulsu.', 'Przy dużych prędkościach impulsy są krótkie.', 'Iloczyn \\(B_0L\\) jest stały.'],
    tip: 'Duże B₀ → L ∝ 1/B₀.',
    relatedRoute: '/teoria/swiatlowody#q12'
  },
  {
    id: 'm2027-b0l-smf',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier2',
    isNew2027: true,
    question: 'Iloczyn \\(B_0L\\) dla SMF przy 1550 nm (\\(D = 18\\ \\mathrm{ps/(km\\cdot nm)}\\), \\(\\sigma_\\lambda = 1\\ \\mathrm{nm}\\)) wynosi ok.:',
    options: ['7,5 Mb/s·km', '1,1 Gb/s·km', '14 Gb/s·km', '250 Gb/s·km'],
    correctIndex: 2,
    explanation: '\\(B_0L = \\frac{1}{4|D|\\sigma_\\lambda} = \\frac{1}{4\\cdot 18\\cdot 10^{-12}}\\approx 1{,}4\\cdot10^{10}\\ \\mathrm{b/s\\cdot km}\\). 7,5 Mb/s·km to MMF skokowy, 1,1 Gb/s·km to MMF gradientowy, a 250 Gb/s·km to SMF przy 1300 nm.',
    flashcardFront: 'Iloczyny \\(B_0L\\) z Modułu 2:',
    flashcardBack: [
      'MMF skok.: \\(c/(2(n_1-n_2))\\) = 7,5 Mb/s·km; grad.: \\(cn_1/(n_1-n_2)^2\\) = 1,1 Gb/s·km.',
      'SMF: \\(1/(4|D|\\sigma_\\lambda)\\): 250 (1300 nm), 14 (1550 nm), 63 Gb/s·km (LEAF).'
    ],
    tips: ['Kryterium: \\(\\sigma_\\tau \\le 1/(4B_0)\\).', '\\(1/(4\\cdot 18)\\approx 0{,}014\\).', 'ps → \\(10^{-12}\\).'],
    tip: '≈ 14 Gb/s·km.',
    relatedRoute: '/zadania/4#t7'
  },
  {
    id: 'm2027-dcf38-length',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier2',
    isNew2027: true,
    question: 'Ile km włókna DCF38 (\\(D = -38\\)) skompensuje 100 km włókna LEAF (\\(D = 4\\ \\mathrm{ps/(km\\cdot nm)}\\))?',
    options: ['ok. 3,8 km', 'ok. 10,5 km', 'ok. 38 km', 'ok. 100 km'],
    correctIndex: 1,
    explanation: '\\(L_{DCF} = -\\frac{L_{SMF}D_{SMF}}{D_{DCF}} = \\frac{100\\cdot 4}{38}\\approx 10{,}5\\ \\mathrm{km}\\).',
    flashcardFront: 'Długość DCF — wzór:',
    flashcardBack: ['\\(L_{SMF}D_{SMF} + L_{DCF}D_{DCF} = 0\\)', 'LEAF 100 km + DCF38 → ok. 10,5 km.'],
    tips: ['Suma dyspersji ma wynieść zero.', '\\(100\\cdot 4 = 400\\ \\mathrm{ps/nm}\\).', '\\(400/38\\approx 10{,}5\\).'],
    tip: '≈ 10,5 km.',
    relatedRoute: '/zadania/4#t5'
  },
  {
    id: 'm2027-amp-spacing',
    category: 'zadania_wzory',
    categoryLabel: 'Zadania i wzory egzaminacyjne',
    tier: 'tier2',
    isNew2027: true,
    question: 'Dlaczego z siatką Bragga odległość między wzmacniaczami EDFA wychodzi większa niż z DCF (Moduł 2: ok. 117 km vs ok. 111 km)?',
    options: [
      'Siatka Bragga wzmacnia sygnał',
      'Siatka ma stałe, małe straty (≤ 1,5 dB), a tłumienie DCF rośnie z długością kompensowanego odcinka',
      'DCF zwiększa dyspersję',
      'Siatka Bragga nie wymaga złączy'
    ],
    correctIndex: 1,
    explanation: 'W bilansie \\(G \\ge P_C + \\alpha_{SMF}L + \\alpha_{DCF}L_{DCF} + P_m\\) człon DCF rośnie z \\(L\\) (\\(L_{DCF}\\propto L\\)), a siatka wnosi stałe ok. 1 dB.',
    flashcardFront: 'Bilans segmentu EDFA–EDFA:',
    flashcardBack: [
      '\\(G\\ge P_C+\\alpha_{SMF}L_{SMF}+\\alpha_{DCF}L_{DCF}+P_m\\)',
      '\\(P_C=(L/L_s-1)A_s+mA_{zl}\\); EDFA co 30–120 km, regeneratory 3R co 50–600 km.'
    ],
    tips: ['Porównaj człony bilansu.', '\\(L_{DCF}\\) zależy od \\(L_{SMF}\\).', 'Siatka + cyrkulator ≈ 1–1,5 dB.'],
    tip: 'Straty FBG są stałe, straty DCF rosną z L.',
    relatedRoute: '/zadania/4#t10'
  }
];
