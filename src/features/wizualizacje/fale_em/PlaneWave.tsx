import React, { useEffect, useRef, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { C, F, Z0_VAC, fmt, fmtLen, fmtSig } from './shared';

/**
 * Fala płaska TEM (podręcznik, rozdz. 2.2–2.3, rys. 2.1).
 *  n = √(εr·μr) (2.2.6),  v_p = c/n (2.2.7),  Z = √(μr μ0 / εr ε0) = 120π·√(μr/εr) (2.3.1–2.3.2),
 *  λ = v_p / f — częstotliwość nie zmienia się, maleje długość fali.
 */

type FreqKey = '100' | '900' | '2412' | '5800';
const FREQS: { value: FreqKey; label: string }[] = [
  { value: '100', label: '100 MHz' },
  { value: '900', label: '900 MHz' },
  { value: '2412', label: '2,412 GHz' },
  { value: '5800', label: '5,8 GHz' },
];

const W = 600;
const HGT = 270;
const Z0X = 70; // ekranowe z = 0
const ZLEN = 480; // długość osi z = 2·λ0
const AXY = 160; // wysokość osi z na rysunku
const A = 78; // amplituda na rysunku [px]
const U: [number, number] = [-0.62, 0.42]; // rzut ukośny osi y (w stronę obserwatora)
const LAMBDA0_PX = ZLEN / 2;

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export default function PlaneWave() {
  const [epsR, setEpsR] = useState(4);
  const [muR, setMuR] = useState(1);
  const [fKey, setFKey] = useState<FreqKey>('900');
  const [play, setPlay] = useState<'on' | 'off'>(() => (prefersReducedMotion() ? 'off' : 'on'));
  const [phase, setPhase] = useState(0);
  // Animacja pauzuje, gdy rysunek jest poza ekranem (oszczędza CPU i baterię)
  const figRef = useRef<SVGSVGElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = figRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (play !== 'on' || !onScreen) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      // ω na rysunku: jeden okres na 2 s — taki sam w każdym ośrodku (f się nie zmienia)
      setPhase((p) => (p + dt * Math.PI) % (2 * Math.PI));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, onScreen]);

  const fHz = Number(fKey) * 1e6;
  const n = Math.sqrt(epsR * muR);
  const vp = C / n;
  const lambda0 = C / fHz;
  const lambda = vp / fHz;
  const Z = Z0_VAC * Math.sqrt(muR / epsR);

  const k = (2 * Math.PI * n) / LAMBDA0_PX;
  const k0 = (2 * Math.PI) / LAMBDA0_PX;
  const N = 240;
  const ePts: string[] = [];
  const hPts: string[] = [];
  const vacPts: string[] = [];
  const stems: { z: number; e: number; h: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const z = (i / N) * ZLEN;
    const e = Math.cos(k * z - phase);
    const ev = Math.cos(k0 * z - phase);
    const sx = Z0X + z;
    ePts.push(`${sx.toFixed(1)},${(AXY - A * e).toFixed(1)}`);
    hPts.push(`${(sx + U[0] * A * e).toFixed(1)},${(AXY + U[1] * A * e).toFixed(1)}`);
    vacPts.push(`${sx.toFixed(1)},${(AXY - A * ev).toFixed(1)}`);
    if (i % 6 === 0) stems.push({ z: sx, e, h: e });
  }

  const lambdaPx = LAMBDA0_PX / n;
  const brY = 22;

  return (
    <VizCard
      id="fala-tem"
      title="Fala płaska TEM w ośrodku bezstratnym"
      source="Podręcznik, rozdz. 2.2–2.3, rys. 2.1"
      intro={
        <>
          Pola <b className="text-txt">E</b> i <b className="text-txt">H</b> leżą w płaszczyźnie prostopadłej do kierunku propagacji (E<sub>z</sub> = 0,
          H<sub>z</sub> = 0), są do siebie prostopadłe i drgają <b className="text-txt">w tej samej fazie</b>. Zmień parametry ośrodka: częstotliwość zostaje ta sama,
          a fala zwalnia (<F>v<sub>p</sub> = c/n</F>) i skraca się (<F>λ = λ₀/n</F>).
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Przenikalność elektryczna ε<sub>r</sub></>} value={epsR} min={1} max={10} step={0.1} onChange={setEpsR} display={fmt(epsR, 1)} />
        <VizSlider label={<>Przenikalność magnetyczna μ<sub>r</sub></>} value={muR} min={1} max={4} step={0.1} onChange={setMuR} display={fmt(muR, 1)} />
        <div className="flex flex-col gap-1.5">
          <span>Częstotliwość f</span>
          <VizToggle label="Częstotliwość" value={fKey} options={FREQS} onChange={setFKey} />
        </div>
      </VizControls>
      <div className="flex flex-wrap items-center gap-3 mb-3 text-[15px]">
        <span className="text-muted">Animacja:</span>
        <VizToggle
          label="Animacja"
          value={play}
          options={[
            { value: 'on', label: 'ruch' },
            { value: 'off', label: 'pauza' },
          ]}
          onChange={setPlay}
        />
      </div>

      <VizLegend
        items={[
          { name: <>E<sub>x</sub> — pole elektryczne</>, color: VIZ_COLORS[0] },
          { name: <>H<sub>y</sub> — pole magnetyczne</>, color: VIZ_COLORS[1] },
          { name: 'E w próżni (odniesienie)', color: VIZ_COLORS[2], dashed: true },
        ]}
      />

      <VizFigure caption="Rzut ukośny: oś x w górę, oś y w stronę obserwatora, z — kierunek propagacji. Amplitudy E i H unormowane (H rysowane jako Z·H).">
        <svg ref={figRef} viewBox={`0 0 ${W} ${HGT}`} className="w-full h-auto select-none" style={{ minWidth: W }} role="img" aria-label="Animacja fali płaskiej TEM: pole E wzdłuż osi x i pole H wzdłuż osi y, propagacja wzdłuż osi z">
          {/* wymiar λ i λ0 */}
          <g fontSize={12} fontFamily="monospace">
            <line x1={Z0X} x2={Z0X + LAMBDA0_PX} y1={brY} y2={brY} stroke={VIZ_AXIS.text} />
            <line x1={Z0X} x2={Z0X} y1={brY - 5} y2={brY + 5} stroke={VIZ_AXIS.text} />
            <line x1={Z0X + LAMBDA0_PX} x2={Z0X + LAMBDA0_PX} y1={brY - 5} y2={brY + 5} stroke={VIZ_AXIS.text} />
            <text x={Z0X + LAMBDA0_PX + 8} y={brY + 4} fill={VIZ_AXIS.text}>λ₀ = {fmtLen(lambda0)}</text>
            <line x1={Z0X} x2={Z0X + lambdaPx} y1={brY + 22} y2={brY + 22} stroke={VIZ_AXIS.strong} />
            <line x1={Z0X} x2={Z0X} y1={brY + 17} y2={brY + 27} stroke={VIZ_AXIS.strong} />
            <line x1={Z0X + lambdaPx} x2={Z0X + lambdaPx} y1={brY + 17} y2={brY + 27} stroke={VIZ_AXIS.strong} />
            <text x={Z0X + lambdaPx + 8} y={brY + 26} fill={VIZ_AXIS.strong}>λ = {fmtLen(lambda)}</text>
          </g>

          {/* osie */}
          <line x1={Z0X} y1={AXY + 4} x2={Z0X} y2={AXY - A - 14} stroke={VIZ_AXIS.text} />
          <text x={Z0X - 6} y={AXY - A - 16} fontSize={13} fill={VIZ_AXIS.strong} textAnchor="end">x</text>
          <line x1={Z0X} y1={AXY} x2={Z0X + U[0] * (A + 26)} y2={AXY + U[1] * (A + 26)} stroke={VIZ_AXIS.text} />
          <text x={Z0X + U[0] * (A + 34)} y={AXY + U[1] * (A + 34) + 4} fontSize={13} fill={VIZ_AXIS.strong} textAnchor="middle">y</text>
          <line x1={Z0X} y1={AXY} x2={Z0X + ZLEN + 18} y2={AXY} stroke={VIZ_AXIS.strong} />
          <polygon points={`${Z0X + ZLEN + 26},${AXY} ${Z0X + ZLEN + 16},${AXY - 5} ${Z0X + ZLEN + 16},${AXY + 5}`} fill={VIZ_AXIS.strong} />
          <text x={Z0X + ZLEN + 26} y={AXY - 10} fontSize={13} fill={VIZ_AXIS.strong} textAnchor="end">z, v</text>

          {/* wektory chwilowe */}
          {stems.map((s, i) => (
            <g key={i} opacity={0.35}>
              <line x1={s.z} y1={AXY} x2={s.z} y2={AXY - A * s.e} stroke={VIZ_COLORS[0]} strokeWidth={1} />
              <line x1={s.z} y1={AXY} x2={s.z + U[0] * A * s.h} y2={AXY + U[1] * A * s.h} stroke={VIZ_COLORS[1]} strokeWidth={1} />
            </g>
          ))}
          <polyline points={vacPts.join(' ')} fill="none" stroke={VIZ_COLORS[2]} strokeWidth={2} strokeDasharray="6 4" opacity={0.8} />
          <polyline points={hPts.join(' ')} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={2} />
          <polyline points={ePts.join(' ')} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} />

          {/* podziałka osi z w jednostkach λ0 */}
          {[0, 0.5, 1, 1.5, 2].map((t) => (
            <g key={t}>
              <line x1={Z0X + t * LAMBDA0_PX} x2={Z0X + t * LAMBDA0_PX} y1={AXY - 4} y2={AXY + 4} stroke={VIZ_AXIS.strong} />
              <text x={Z0X + t * LAMBDA0_PX} y={HGT - 8} fontSize={12} fill={VIZ_AXIS.text} textAnchor="middle" fontFamily="monospace">
                {t === 0 ? '0' : `${fmt(t, 1)} λ₀`}
              </text>
            </g>
          ))}
        </svg>
      </VizFigure>

      <VizReadout
        head={['Wielkość', 'Wzór (podręcznik)', 'Wartość']}
        rows={[
          ['współczynnik załamania n', <F>n = √(ε<sub>r</sub>·μ<sub>r</sub>) (2.2.6)</F>, <b className="font-mono">{fmt(n, 3)}</b>],
          ['prędkość fazowa v_p', <F>v<sub>p</sub> = c/n (2.2.7)</F>, <span className="font-mono">{fmtSig(vp / 1e8, 4)}·10⁸ m/s ({fmt((100 * vp) / C, 1)} % c)</span>],
          ['długość fali w próżni λ₀', <F>λ₀ = c/f</F>, <span className="font-mono">{fmtLen(lambda0)}</span>],
          ['długość fali w ośrodku λ', <F>λ = v<sub>p</sub>/f = λ₀/n</F>, <span className="font-mono">{fmtLen(lambda)}</span>],
          ['impedancja falowa Z', <F>Z = 120π·√(μ<sub>r</sub>/ε<sub>r</sub>) (2.3.1)</F>, <span className="font-mono">{fmt(Z, 1)} Ω</span>],
        ]}
      />
      <VizNote>
        Ośrodek liniowy, jednorodny, izotropowy i bezstratny (σ = 0, więc α = 0). Dla próżni ε<sub>r</sub> = μ<sub>r</sub> = 1: v<sub>p</sub> = c ≈ 3·10⁸ m/s
        i Z₀ = √(μ₀/ε₀) = 120π ≈ 377 Ω (2.3.2). Stosunek E/H = Z — np. w próżni |H| w A/m jest ok. 377 razy mniejsze niż |E| w V/m, dlatego na rysunku H jest przeskalowane.
      </VizNote>
    </VizCard>
  );
}
