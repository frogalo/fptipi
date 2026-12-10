import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizNote, VizReadout, VizSlider } from '../ui';
import { F, type Frame, erf, fmt, gauss, rng, scale } from './common';

/**
 * Wykres oczkowy i jego parametry (rozdz. 5.3, wzory 5.3.1–5.3.2, rys. 5.4).
 *  BER = (p0 + p1)/2 < 10⁻¹²                  (5.3.1)
 *  R0 = (V'max − V'min)/(Vmax − Vmin)          (5.3.2)
 * Sygnał NRZ (poziomy 0,1 i 1), impulsy rozmyte filtrem gaussowskim (dyspersja), szum addytywny i jitter.
 */

const N_BITS = 160;
const P0 = 0.1;
const P1 = 1;
const SIGMA_RISE = 0.08; // własne rozmycie zbocza nadajnika/odbiornika [T]
const PTS = 81; // punktów na ślad (okno 2T)

const FRAME: Frame = { W: 640, H: 340, pad: { top: 18, right: 64, bottom: 36, left: 64 } };
const xPx = scale(0, 2, FRAME.pad.left, FRAME.W - FRAME.pad.right);
const yPx = scale(-0.2, 1.3, FRAME.H - FRAME.pad.bottom, FRAME.pad.top);

function erfc(x: number) {
  if (x > 3) return Math.exp(-x * x) / (x * Math.sqrt(Math.PI)) * (1 - 1 / (2 * x * x));
  return 1 - erf(x);
}

function fmtBer(b: number) {
  if (!(b > 0) || b < 1e-15) return '< 10⁻¹⁵';
  const e = Math.floor(Math.log10(b));
  const m = b / 10 ** e;
  const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
  return `${fmt(m, 1)}·10${sup}`;
}

export default function EyeDiagram() {
  const [disp, setDisp] = useState(0.15);
  const [noise, setNoise] = useState(0.03);
  const [jitter, setJitter] = useState(0.02);

  const sim = useMemo(() => {
    const rand = rng(20260210);
    const bits = Array.from({ length: N_BITS }, () => (rand() < 0.5 ? 0 : 1));
    const jit = bits.map(() => gauss(rand) * jitter);
    const s = Math.sqrt(SIGMA_RISE ** 2 + disp ** 2);
    const phi = (x: number) => 0.5 * (1 + erf(x / (s * Math.SQRT2)));
    const clean = (t: number) => {
      let v = 0;
      const k0 = Math.max(0, Math.floor(t) - 6);
      const k1 = Math.min(N_BITS - 1, Math.floor(t) + 6);
      for (let k = k0; k <= k1; k++) {
        if (!bits[k]) continue;
        const a = k + jit[k];
        const b = k + 1 + (k + 1 < N_BITS ? jit[k + 1] : 0);
        v += phi(t - a) - phi(t - b);
      }
      return P0 + (P1 - P0) * v;
    };

    const traces: { bit: number; prev: number; next: number; vals: number[] }[] = [];
    for (let k = 4; k < N_BITS - 4; k++) {
      const vals: number[] = [];
      let lp = 0;
      for (let i = 0; i < PTS; i++) {
        const w = (2 * i) / (PTS - 1);
        const t = k + w - 0.5;
        lp = 0.6 * lp + 0.4 * gauss(rand) * noise; // szum o ograniczonym paśmie
        vals.push(clean(t) + lp * 1.6);
      }
      traces.push({ bit: bits[k], prev: bits[k - 1], next: bits[k + 1], vals });
    }

    // poziomy w punkcie próbkowania (środek oka, w = 1)
    const mid = (PTS - 1) / 2;
    const ones = traces.filter((t) => t.bit).map((t) => t.vals[mid]);
    const zeros = traces.filter((t) => !t.bit).map((t) => t.vals[mid]);
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    const std = (a: number[]) => Math.sqrt(mean(a.map((v) => (v - mean(a)) ** 2)));
    const vmax = Math.max(...ones);
    const vpmax = Math.min(...ones);
    const vmin = Math.min(...zeros);
    const vpmin = Math.max(...zeros);
    const mu1 = mean(ones);
    const mu0 = mean(zeros);
    const vth = (mu1 + mu0) / 2;
    const r0 = (vpmax - vpmin) / (vmax - vmin);
    const p1 = 0.5 * erfc((mu1 - vth) / (Math.max(std(ones), 1e-6) * Math.SQRT2));
    const p0 = 0.5 * erfc((vth - mu0) / (Math.max(std(zeros), 1e-6) * Math.SQRT2));
    const ber = (p0 + p1) / 2;

    // szerokość oka: przedział wokół w = 1, w którym wszystkie „1” > próg i wszystkie „0” < próg
    const openAt = (i: number) => {
      const w = (2 * i) / (PTS - 1);
      return traces.every((tr) => {
        const b = w < 0.5 ? tr.prev : w <= 1.5 ? tr.bit : tr.next;
        return b ? tr.vals[i] > vth : tr.vals[i] < vth;
      });
    };
    let lo = mid;
    let hi = mid;
    if (openAt(mid)) {
      while (lo > 0 && openAt(lo - 1)) lo--;
      while (hi < PTS - 1 && openAt(hi + 1)) hi++;
    }
    const width = openAt(mid) ? (2 * (hi - lo)) / (PTS - 1) : 0;

    // zniekształcenie czasowe ΔT: rozrzut chwil przecięcia progu w pobliżu w = 0,5
    const cross: number[] = [];
    traces.forEach((tr) => {
      if (tr.prev === tr.bit) return;
      for (let i = 1; i < mid; i++) {
        const a = tr.vals[i - 1] - vth;
        const b = tr.vals[i] - vth;
        if (a === 0 || a * b < 0) {
          const wi = (2 * (i - 1 + a / (a - b))) / (PTS - 1);
          cross.push(wi);
          break;
        }
      }
    });
    const dT = cross.length ? Math.max(...cross) - Math.min(...cross) : 0;
    const cMin = cross.length ? Math.min(...cross) : 0.5;
    const cMax = cross.length ? Math.max(...cross) : 0.5;

    let d = '';
    traces.forEach((tr) => {
      tr.vals.forEach((v, i) => {
        const x = xPx((2 * i) / (PTS - 1));
        const y = yPx(Math.max(-0.2, Math.min(1.3, v)));
        d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
      });
    });

    return {
      d,
      vmax,
      vpmax,
      vmin,
      vpmin,
      vth,
      r0,
      ber,
      p0,
      p1,
      width,
      wLo: (2 * lo) / (PTS - 1),
      wHi: (2 * hi) / (PTS - 1),
      dT,
      cMin,
      cMax,
      ex: mu1 / Math.max(mu0, 1e-3),
    };
  }, [disp, noise, jitter]);

  const levels: { v: number; label: string }[] = [
    { v: sim.vmax, label: 'Vmax' },
    { v: sim.vpmax, label: "V'max" },
    { v: sim.vpmin, label: "V'min" },
    { v: sim.vmin, label: 'Vmin' },
  ];

  return (
    <VizCard
      id="oko"
      title="Wykres oczkowy i stopa błędu BER"
      source="Podręcznik, rozdz. 5.3, wzory (5.3.1)–(5.3.2), rys. 5.4"
      intro={
        <>
          Nałożone na siebie przebiegi wszystkich kombinacji bitów tworzą „oko”. Dyspersja rozmywa zbocza i przymyka oko w pionie, szum pogrubia poziomy, a
          jitter rozmywa przecięcia w czasie (<F>ΔT</F>). Rozwartość <F>R₀ = (V′<sub>max</sub> − V′<sub>min</sub>)/(V<sub>max</sub> − V<sub>min</sub>)</F>;
          wymaganie norm: <F>BER = (p₀ + p₁)/2 &lt; 10⁻¹²</F>.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Poszerzenie impulsu (dyspersja) σ/T" value={disp} min={0} max={0.6} step={0.01} onChange={setDisp} display={fmt(disp, 2)} />
        <VizSlider label="Szum (odch. std.)" value={noise} min={0} max={0.12} step={0.005} onChange={setNoise} display={fmt(noise, 3)} />
        <VizSlider label="Jitter (odch. std.)" value={jitter} min={0} max={0.1} step={0.005} onChange={setJitter} display={`${fmt(jitter, 3)} T`} />
      </VizControls>

      <VizFigure caption={`Okno 2T, ${N_BITS - 8} nałożonych śladów pseudolosowej sekwencji NRZ. Pionowa linia — najlepsze miejsce próbkowania Tp; przerywana pozioma — próg decyzyjny.`}>
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none" role="img" aria-label="Wykres oczkowy z oznaczonymi poziomami Vmax, V'max, V'min, Vmin">
          <rect x={FRAME.pad.left} y={FRAME.pad.top} width={FRAME.W - FRAME.pad.left - FRAME.pad.right} height={FRAME.H - FRAME.pad.top - FRAME.pad.bottom} fill="none" stroke={VIZ_AXIS.grid} />
          {[0.5, 1, 1.5].map((w) => (
            <line key={w} x1={xPx(w)} x2={xPx(w)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.grid} />
          ))}
          <path d={sim.d} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={1} strokeOpacity={0.35} strokeLinejoin="round" />
          {levels.map((l, i) => (
            <g key={l.label}>
              <line x1={xPx(0.75)} x2={xPx(1.25)} y1={yPx(l.v)} y2={yPx(l.v)} stroke={VIZ_AXIS.strong} strokeWidth={1.5} strokeDasharray={i === 1 || i === 2 ? '5 3' : undefined} />
              <text x={i % 3 === 0 ? FRAME.pad.left - 6 : FRAME.W - FRAME.pad.right + 6} y={yPx(l.v) + 4} fontSize={12} textAnchor={i % 3 === 0 ? 'end' : 'start'} fill={VIZ_AXIS.strong} fontFamily="monospace">
                {l.label}
              </text>
            </g>
          ))}
          <line x1={FRAME.pad.left} x2={FRAME.W - FRAME.pad.right} y1={yPx(sim.vth)} y2={yPx(sim.vth)} stroke={VIZ_AXIS.text} strokeDasharray="6 4" />
          <text x={FRAME.pad.left + 4} y={yPx(sim.vth) - 5} fontSize={11} fill={VIZ_AXIS.text}>próg decyzyjny</text>
          <line x1={xPx(1)} x2={xPx(1)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.strong} strokeWidth={1} />
          <text x={xPx(1)} y={FRAME.pad.top - 5} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.strong}>Tp</text>
          {sim.width > 0 && (
            <g>
              <line x1={xPx(sim.wLo)} x2={xPx(sim.wHi)} y1={FRAME.H - FRAME.pad.bottom + 14} y2={FRAME.H - FRAME.pad.bottom + 14} stroke={VIZ_AXIS.strong} strokeWidth={1.5} />
              <line x1={xPx(sim.wLo)} x2={xPx(sim.wLo)} y1={FRAME.H - FRAME.pad.bottom + 9} y2={FRAME.H - FRAME.pad.bottom + 19} stroke={VIZ_AXIS.strong} />
              <line x1={xPx(sim.wHi)} x2={xPx(sim.wHi)} y1={FRAME.H - FRAME.pad.bottom + 9} y2={FRAME.H - FRAME.pad.bottom + 19} stroke={VIZ_AXIS.strong} />
              <text x={xPx(1)} y={FRAME.H - 4} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text}>przedział próbkowania</text>
            </g>
          )}
          <g>
            <line x1={xPx(sim.cMin)} x2={xPx(sim.cMax)} y1={FRAME.pad.top + 8} y2={FRAME.pad.top + 8} stroke={VIZ_AXIS.strong} strokeWidth={2} />
            <text x={xPx(0.5)} y={FRAME.pad.top - 5} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.strong}>ΔT</text>
          </g>
        </svg>
      </VizFigure>

      <VizReadout
        head={['Parametr', 'Wartość']}
        rows={[
          [<>Rozwartość R₀ = (V′max − V′min)/(Vmax − Vmin)</>, <span className="font-mono">{sim.r0 > 0 ? fmt(sim.r0, 3) : `${fmt(sim.r0, 3).replace('-', '−')} — oko zamknięte`}</span>],
          ['Szerokość oka (przedział próbkowania)', <span className="font-mono">{fmt(sim.width, 2)} T</span>],
          ['Zniekształcenie czasowe przecięcia ΔT', <span className="font-mono">{fmt(sim.dT, 3)} T</span>],
          ['Współczynnik ekstynkcji EX (średni poziom „1” / „0”)', <span className="font-mono">{fmt(sim.ex, 1)} ({fmt(10 * Math.log10(sim.ex), 1)} dB)</span>],
          [<>BER = (p₀ + p₁)/2 — szacunek</>, <span className={`font-mono ${sim.ber < 1e-12 ? '' : 'text-red'}`}>{fmtBer(sim.ber)} {sim.ber < 1e-12 ? '(< 10⁻¹² ✓)' : '(> 10⁻¹²)'}</span>],
        ]}
      />
      <VizNote>
        V′max / V′min to wewnętrzne krawędzie oka w chwili Tp (najniższa „1” i najwyższa „0”), Vmax / Vmin — skrajne wartości sygnału. BER szacowany z założenia
        gaussowskiego rozkładu poziomów „1” i „0” w chwili próbkowania (model poglądowy). 10⁻¹² oznacza jeden błąd na bilion (10¹²) bitów.
      </VizNote>
    </VizCard>
  );
}
