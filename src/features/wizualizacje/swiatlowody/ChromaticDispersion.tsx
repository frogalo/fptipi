import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { Axes, Dot, F, type Frame, fmt, fmtTime, pathOf, scale, usePointerX } from './common';

/**
 * Dyspersja chromatyczna D_C = D_λ + D_W (rozdz. 4.3, wzory 4.3.3–4.3.7, rys. 4.7–4.8).
 *  D_λ = −(λ/c)·d²n/dλ²   (4.3.5) — n(λ) szkła SiO2 z równania Sellmeiera (Malitson 1965)
 *  D_W — ma przeciwny znak i częściowo kompensuje D_λ; tu model poglądowy D_W(λ) = D_W(1550)·(λ/1550 nm)²
 *  σ_τ = |D_C|·σ_λ·L      (4.3.4), (4.3.7)
 */

const SB = [0.6961663, 0.4079426, 0.8974794];
const SC = [0.0684043, 0.1162414, 9.896161]; // µm

function nSilica(um: number) {
  const l2 = um * um;
  return Math.sqrt(1 + SB.reduce((s, b, i) => s + (b * l2) / (l2 - SC[i] * SC[i]), 0));
}

/** D_λ [ps/(nm·km)] */
export function materialD(nm: number) {
  const um = nm / 1000;
  const h = 1e-3;
  const d2 = (nSilica(um + h) - 2 * nSilica(um) + nSilica(um - h)) / (h * h); // 1/µm²
  return -(um * 1e-6 / 2.99792458e8) * d2 * 1e12 * 1e6;
}

const waveguideD = (nm: number, dw1550: number) => dw1550 * (nm / 1550) ** 2;

const PRESETS = [
  { value: 'g652', label: 'G.652 (SMF)', dw: -5 },
  { value: 'g655', label: 'G.655 (NZDSF)', dw: -17.5 },
  { value: 'g653', label: 'G.653 (DSF)', dw: -21.9 },
] as const;

const FRAME: Frame = { W: 640, H: 340, pad: { top: 16, right: 16, bottom: 44, left: 52 } };
const X_MIN = 1100;
const X_MAX = 1700;
const Y_MIN = -40;
const Y_MAX = 40;
const xPx = scale(X_MIN, X_MAX, FRAME.pad.left, FRAME.W - FRAME.pad.right);
const yPx = scale(Y_MIN, Y_MAX, FRAME.H - FRAME.pad.bottom, FRAME.pad.top);
const clampY = (v: number) => Math.min(Y_MAX, Math.max(Y_MIN, v));

export default function ChromaticDispersion() {
  const [dw, setDw] = useState(-5);
  const [sigmaL, setSigmaL] = useState(0.1);
  const [lenKm, setLenKm] = useState(100);
  const { hover, handlers } = usePointerX(FRAME, X_MIN, X_MAX);
  const lam = hover ?? 1550;

  const { paths, zero } = useMemo(() => {
    const m: [number, number][] = [];
    const w: [number, number][] = [];
    const c: [number, number][] = [];
    let zero: number | null = null;
    let prev: number | null = null;
    for (let x = X_MIN; x <= X_MAX; x += 5) {
      const dm = materialD(x);
      const dwv = waveguideD(x, dw);
      const dc = dm + dwv;
      m.push([xPx(x), yPx(clampY(dm))]);
      w.push([xPx(x), yPx(clampY(dwv))]);
      c.push([xPx(x), yPx(clampY(dc))]);
      if (prev !== null && zero === null && prev < 0 && dc >= 0) zero = x - (5 * dc) / (dc - prev);
      prev = dc;
    }
    return { paths: [pathOf(m), pathOf(w), pathOf(c)], zero };
  }, [dw]);

  const dm = materialD(lam);
  const dwv = waveguideD(lam, dw);
  const dc = dm + dwv;
  const sigmaTau = Math.abs(dc) * sigmaL * lenKm * 1e-12; // ps → s
  const preset = PRESETS.find((p) => p.dw === dw)?.value ?? '';

  const xTicks = [1100, 1200, 1300, 1400, 1500, 1600, 1700].map((t) => ({ px: xPx(t), label: String(t) }));
  const yTicks = [-40, -20, 0, 20, 40].map((t) => ({ px: yPx(t), label: String(t).replace('-', '−') }));

  return (
    <VizCard
      id="dyspersja-chromatyczna"
      title="Dyspersja chromatyczna: materiałowa + falowodowa"
      source="Podręcznik, rozdz. 4.3, wzory (4.3.3)–(4.3.7), rys. 4.8"
      intro={
        <>
          <F>D<sub>C</sub> = D<sub>λ</sub> + D<sub>W</sub></F> mówi, o ile pikosekund poszerzy się impuls o szerokości widmowej 1 nm po 1 km. Dyspersja materiałowa{' '}
          <F>D<sub>λ</sub> = −(λ/c)·d²n/dλ²</F> przechodzi przez zero ok. 1270 nm; dyspersja falowodowa ma przeciwny znak i przesuwa zero{' '}
          <F>D<sub>C</sub></F>. Poszerzenie impulsu: <F>σ<sub>τ</sub> = |D<sub>C</sub>|·σ<sub>λ</sub>·L</F>.
        </>
      }
    >
      <div className="mb-3">
        <VizToggle
          label="Typ włókna"
          value={preset}
          options={PRESETS.map((p) => ({ value: p.value, label: p.label }))}
          onChange={(v) => setDw(PRESETS.find((p) => p.value === v)!.dw)}
        />
      </div>
      <VizControls>
        <VizSlider label={<>Dyspersja falowodowa D<sub>W</sub> przy 1550 nm</>} value={dw} min={-25} max={0} step={0.1} onChange={setDw} display={`${fmt(dw, 1)} ps/(nm·km)`} />
        <VizSlider label={<>Szerokość widmowa źródła σ<sub>λ</sub></>} value={sigmaL} min={0.01} max={2} step={0.01} onChange={setSigmaL} display={`${fmt(sigmaL, 2)} nm`} />
        <VizSlider label="Długość łącza L" value={lenKm} min={1} max={200} step={1} onChange={setLenKm} display={`${lenKm} km`} />
      </VizControls>

      <VizLegend
        items={[
          { name: <>dyspersja materiałowa D<sub>λ</sub></>, color: VIZ_COLORS[0] },
          { name: <>dyspersja falowodowa D<sub>W</sub></>, color: VIZ_COLORS[1] },
          { name: <>dyspersja chromatyczna D<sub>C</sub></>, color: VIZ_COLORS[2] },
        ]}
      />

      <VizFigure caption={zero !== null ? `Zero dyspersji chromatycznej λ₀ ≈ ${fmt(zero, 0)} nm. Pionowe linie: okno 2 (1300 nm) i okno 3 (1550 nm).` : 'Pionowe linie: okno 2 (1300 nm) i okno 3 (1550 nm).'}>
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Współczynniki dyspersji w funkcji długości fali" {...handlers}>
          <Axes frame={FRAME} xTicks={xTicks} yTicks={yTicks} xLabel="Długość fali λ [nm]" yLabel="Współczynnik dyspersji [ps/(nm·km)]" />
          <line x1={FRAME.pad.left} x2={FRAME.W - FRAME.pad.right} y1={yPx(0)} y2={yPx(0)} stroke={VIZ_AXIS.text} strokeWidth={1} />
          {[1300, 1550].map((w, i) => (
            <g key={w}>
              <line x1={xPx(w)} x2={xPx(w)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.text} strokeDasharray="2 4" />
              <text x={xPx(w) + 4} y={FRAME.pad.top + 12} fontSize={12} fill={VIZ_AXIS.text}>
                okno {i + 2}
              </text>
            </g>
          ))}
          {paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={VIZ_COLORS[i]} strokeWidth={2} strokeLinejoin="round" />
          ))}
          {zero !== null && <circle cx={xPx(zero)} cy={yPx(0)} r={4} fill={VIZ_AXIS.surface} stroke={VIZ_COLORS[2]} strokeWidth={2} />}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={xPx(hover)} x2={xPx(hover)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              {[dm, dwv, dc].map((v, i) =>
                v >= Y_MIN && v <= Y_MAX ? <circle key={i} cx={xPx(hover)} cy={yPx(v)} r={4.5} fill={VIZ_COLORS[i]} stroke={VIZ_AXIS.surface} strokeWidth={2} /> : null,
              )}
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={[`λ = ${fmt(lam, 0)} nm`, 'Wartość']}
        rows={[
          [<><Dot color={VIZ_COLORS[0]} />D<sub>λ</sub></>, <span className="font-mono">{fmt(dm, 2)} ps/(nm·km)</span>],
          [<><Dot color={VIZ_COLORS[1]} />D<sub>W</sub></>, <span className="font-mono">{fmt(dwv, 2)} ps/(nm·km)</span>],
          [<><Dot color={VIZ_COLORS[2]} />D<sub>C</sub> = D<sub>λ</sub> + D<sub>W</sub></>, <span className="font-mono">{fmt(dc, 2)} ps/(nm·km)</span>],
          [<>σ<sub>τ</sub> = |D<sub>C</sub>|·σ<sub>λ</sub>·L</>, <span className="font-mono">{fmtTime(sigmaTau)}</span>],
        ]}
      />
      <VizNote>
        D<sub>λ</sub> policzono ze wzoru (4.3.5) dla czystego SiO₂ (równanie Sellmeiera, Malitson 1965) — zgodnie z rys. 4.8 zero wypada ok. 1270 nm.
        Przebieg D<sub>W</sub> to model poglądowy (∝ λ²), dobrany tak, by standardowy SMF miał zero ok. 1310 nm i D ≈ 17 ps/(nm·km) przy 1550 nm;
        przesunięcie zera do III okna daje włókno DSF (G.653), a pozostawienie małego, niezerowego D — NZDSF (G.655), które ogranicza FWM.
      </VizNote>
    </VizCard>
  );
}
