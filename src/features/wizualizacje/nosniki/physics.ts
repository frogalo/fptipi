/**
 * Modele fizyczne do wizualizacji „Nośniki danych” (podręcznik A. Szymańskiej, luty 2026, rozdz. 8–9).
 * Funkcje czyste — bez Reacta, żeby dało się je łatwo sprawdzić liczbowo.
 */

/* ───────────────────────── Rozdz. 8.2 — pity i landy ───────────────────────── */

/** Współczynnik załamania poliwęglanu (rozdz. 8.1). */
export const N_PC = 1.55;
/** Długość fali diody GaAlAs w powietrzu [nm] (rozdz. 8.2). */
export const LAMBDA_CD_NM = 780;
/** Średnica wiązki w warstwie odbijającej [µm] (rozdz. 8.2). */
export const SPOT_CD_UM = 1.7;
/** Minimalna długość pitu CD [µm] (rys. 8.13) → długość jednej komórki bitu kanałowego = 0,833/3. */
export const CD_MIN_PIT_UM = 0.833;
export const CD_CELL_UM = CD_MIN_PIT_UM / 3;

/** Długość fali w poliwęglanie λₙ = λ₀ / n [nm]. */
export const lambdaInPc = (lambda0Nm = LAMBDA_CD_NM, n = N_PC) => lambda0Nm / n;

/** Głębokość pitu dająca wygaszenie: d = λₙ / 4 [nm]. */
export const quarterWaveDepth = (lambda0Nm = LAMBDA_CD_NM, n = N_PC) => lambdaInPc(lambda0Nm, n) / 4;

/** Różnica faz fali odbitej od dna pitu i od landu (droga tam i z powrotem: 2d) [rad]. */
export const pitPhase = (depthNm: number, lambda0Nm = LAMBDA_CD_NM, n = N_PC) => (2 * Math.PI * (2 * depthNm)) / lambdaInPc(lambda0Nm, n);

/**
 * Poziom sygnału nad pitem (względem landu = 1). Model: połowa amplitudy plamki odbija się od dna pitu,
 * połowa od otaczającego landu → I = |½ + ½·e^{iφ}|² = cos²(φ/2). Dla d = λₙ/4: φ = π → I = 0.
 */
export const pitLevel = (depthNm: number, lambda0Nm = LAMBDA_CD_NM, n = N_PC) => Math.cos(pitPhase(depthNm, lambda0Nm, n) / 2) ** 2;

/** Bity odczytywane z ciągu pit/land: „1” = zmiana (krawędź pitu), „0” = brak zmiany (rys. 8.8). */
export function transitionsToBits(isPit: boolean[]): (0 | 1)[] {
  return isPit.map((p, i) => (i > 0 && p !== isPit[i - 1] ? 1 : 0));
}

/** Odwrotnie: z ciągu bitów (1 = zmiana) i stanu początkowego — ciąg pit/land. */
export function bitsToPits(bits: (0 | 1)[], startPit = false): boolean[] {
  const out: boolean[] = [];
  let cur = startPit;
  bits.forEach((b, i) => {
    if (i > 0 && b === 1) cur = !cur;
    out.push(cur);
  });
  return out;
}

/**
 * Sygnał fotodetektora wzdłuż ścieżki: poziomy komórek (land = 1, pit = pitLevel) uśrednione
 * gaussowskim profilem plamki o średnicy (1/e²) spotCells komórek. x w jednostkach komórek.
 */
export function detectorSignal(isPit: boolean[], pitLvl: number, x: number, spotCells: number): number {
  const sigma = spotCells / 4; // średnica 1/e² = 4σ
  let num = 0;
  let den = 0;
  const lo = Math.max(0, Math.floor(x - 4 * sigma));
  const hi = Math.min(isPit.length - 1, Math.ceil(x + 4 * sigma));
  for (let i = lo; i <= hi; i++) {
    // całka gaussa po komórce [i, i+1] — przybliżona 4 punktami
    for (let k = 0; k < 4; k++) {
      const xc = i + (k + 0.5) / 4;
      const w = Math.exp(-((xc - x) ** 2) / (2 * sigma * sigma));
      num += w * (isPit[i] ? pitLvl : 1);
      den += w;
    }
  }
  return den > 0 ? num / den : 1;
}

/* ──────────────────────── Rozdz. 8.3 — CD / DVD / Blu-ray ──────────────────────── */

export interface DiscFormat {
  id: 'cd' | 'dvd' | 'bd';
  name: string;
  lambdaNm: number;
  /** apertura numeryczna obiektywu — NIE podana w podręczniku (wartość typowa, założenie) */
  na: number;
  /** odstęp ścieżek [µm] */
  pitchUm: number;
  /** minimalna długość pitu [µm] */
  minPitUm: number;
  /** czy geometria pochodzi z podręcznika */
  fromBook: boolean;
}

export const DISC_FORMATS: DiscFormat[] = [
  { id: 'cd', name: 'CD', lambdaNm: 780, na: 0.45, pitchUm: 1.6, minPitUm: 0.833, fromBook: true },
  { id: 'dvd', name: 'DVD', lambdaNm: 650, na: 0.6, pitchUm: 0.74, minPitUm: 0.4, fromBook: true },
  { id: 'bd', name: 'Blu-ray', lambdaNm: 405, na: 0.85, pitchUm: 0.32, minPitUm: 0.149, fromBook: false },
];

/**
 * Średnica plamki ∝ λ / NA, wyskalowana tak, by dla CD (780 nm, NA = 0,45) wynosiła 1,7 µm (rozdz. 8.2).
 */
export const spotDiameterUm = (lambdaNm: number, na: number) => SPOT_CD_UM * (lambdaNm / LAMBDA_CD_NM) * (0.45 / na);

/** Szerokość pitu: 0,6 µm dla CD (rozdz. 8.1), dla pozostałych formatów skalowana z odstępem ścieżek (założenie). */
export const pitWidthUm = (pitchUm: number) => 0.6 * (pitchUm / 1.6);

/** Względna gęstość powierzchniowa zapisu (CD = 1) = (p_CD·l_CD) / (p·l). */
export const relativeDensity = (pitchUm: number, minPitUm: number) => (1.6 * 0.833) / (pitchUm * minPitUm);

/* ──────────────────────── Rozdz. 8.2 — CD-RW: przemiana fazowa ──────────────────────── */

export const T_AMBIENT = 25;
/** Próg kasowania (wyżarzania) — „powyżej 200 °C” (rozdz. 8.2). */
export const T_ERASE = 200;
/** Temperatura topnienia — dolna granica zakresu 500–700 °C (rozdz. 8.2). */
export const T_MELT = 500;
/** Moc maksymalna (wypalanie obszarów amorficznych) i maksymalna moc odczytu [mW]. */
export const P_WRITE_MAX = 15;
export const P_READ_MAX = 3;
/** Założony liniowy model nagrzewania: T = T₀ + k·P, k dobrane tak, by 15 mW → ok. 650 °C. */
export const HEAT_K = 42;
export const rwPeakTemp = (pMw: number) => T_AMBIENT + HEAT_K * pMw;

export type RwPhase = 'kryst' | 'amorf';
export type RwAction = 'odczyt' | 'brak' | 'kasowanie' | 'zapis';

export function rwAction(pMw: number): RwAction {
  const t = rwPeakTemp(pMw);
  if (t >= T_MELT) return 'zapis';
  if (t >= T_ERASE) return 'kasowanie';
  if (pMw <= P_READ_MAX) return 'odczyt';
  return 'brak';
}

export function rwApply(phase: RwPhase, pMw: number): RwPhase {
  const a = rwAction(pMw);
  if (a === 'zapis') return 'amorf';
  if (a === 'kasowanie') return 'kryst';
  return phase;
}

/* ──────────────────────── Rozdz. 8.3 — CD-MO ──────────────────────── */

/** Temperatura Curie warstwy MO: 150 ÷ 180 °C (rozdz. 8.3); przyjęto środek zakresu. */
export const T_CURIE_MIN = 150;
export const T_CURIE_MAX = 180;
export const T_CURIE = 165;

/** Domena: +1 = „N u góry” (logiczna 1), −1 = „S u góry” (stan czystej płyty, rys. 8.11). */
export type Dom = 1 | -1;

export function moWrite(
  domains: Dom[],
  bits: (0 | 1)[],
  method: 'omm' | 'mfmm',
  spotTemp: number,
  fieldUp: boolean,
): Dom[] {
  const hot = spotTemp >= T_CURIE;
  return domains.map((d, i) => {
    if (!hot) return d; // pole zewnętrzne za słabe, by przemagnesować zimny nośnik
    if (method === 'omm') return bits[i] === 1 ? (fieldUp ? 1 : -1) : d; // stałe pole, laser impulsowany bitami
    return bits[i] === 1 ? 1 : -1; // MFMM: laser stale, pole odwraca się zgodnie z bitem
  });
}

/* ──────────────────────── Rozdz. 9 — pętla histerezy ──────────────────────── */

export interface LoopParams {
  /** koercja H_c (jednostki umowne) */
  hc: number;
  /** szerokość przejścia (nachylenie pętli) */
  a: number;
  /** indukcja nasycenia B_s */
  bs: number;
}

/** Model pętli: gałąź opadająca B = B_s·tanh((H + H_c)/a), rosnąca B = B_s·tanh((H − H_c)/a). */
export const loopUpper = (p: LoopParams, h: number) => p.bs * Math.tanh((h + p.hc) / p.a);
export const loopLower = (p: LoopParams, h: number) => p.bs * Math.tanh((h - p.hc) / p.a);
/** Pozostałość magnetyczna B_r = B(H = 0) na gałęzi opadającej. */
export const remanence = (p: LoopParams) => loopUpper(p, 0);

/** Wpływ temperatury (model): H_c ∝ (1 − T/T_C), B_s ∝ √(1 − T/T_C); przy T = T_C pętla znika. */
export function atTemperature(p: LoopParams, tRel: number): LoopParams {
  const f = Math.max(0, 1 - tRel);
  return { hc: p.hc * f, a: p.a, bs: p.bs * Math.sqrt(f) };
}

/* ──────────────────────── Rozdz. 9.1–9.2 — zapis cyfrowy i głowica GMR ──────────────────────── */

/** Kierunek namagnesowania komórek: „1” = zmiana kierunku (rys. 9.3). +1 = S|N (N po prawej). */
export function bitsToMagnetization(bits: (0 | 1)[], start: Dom = 1): Dom[] {
  const out: Dom[] = [];
  let cur: Dom = start;
  bits.forEach((b, i) => {
    if (i > 0 && b === 1) cur = (cur === 1 ? -1 : 1) as Dom;
    out.push(cur);
  });
  return out;
}

/** Ścianki domenowe: pozycja (granica przed komórką i) i znak: +1 = ścianka N–N, −1 = ścianka S–S. */
export function walls(m: Dom[]): { x: number; sign: 1 | -1 }[] {
  const out: { x: number; sign: 1 | -1 }[] = [];
  for (let i = 1; i < m.length; i++) {
    if (m[i] !== m[i - 1]) out.push({ x: i, sign: m[i - 1] === 1 ? 1 : -1 }); // N po prawej poprzedniej → N–N
  }
  return out;
}

/** Pole rozproszone nad nośnikiem (składowa prostopadła, znormalizowana) — lorentzian o szerokości = wys. lotu. */
export function strayField(ws: { x: number; sign: 1 | -1 }[], x: number, fly: number): number {
  let h = 0;
  for (const w of ws) h += (w.sign * fly * fly) / ((x - w.x) ** 2 + fly * fly);
  return Math.max(-1, Math.min(1, h));
}

/**
 * Zawór spinowy: warstwa twarda namagnesowana prostopadle (↑), miękka w spoczynku równolegle do nośnika (→).
 * Pole H obraca warstwę miękką: sin ψ = H (ψ od poziomu). Kąt między warstwami θ: cos θ = sin ψ.
 * R/R_P = 1 + (ΔR/R)·(1 − cos θ)/2  → N–N (H>0): R maleje, S–S (H<0): R rośnie.
 */
export function gmrResistance(h: number, dRr: number): number {
  return 1 + (dRr * (1 - h)) / 2;
}
