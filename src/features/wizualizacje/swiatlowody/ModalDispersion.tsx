import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider } from '../ui';
import { Axes, C_LIGHT, Dot, F, type Frame, fmt, fmtRate, fmtTime, pathOf, scale, usePointerX } from './common';

/**
 * Dyspersja modowa: poszerzanie impulsu w MMF skokowym i gradientowym (rozdz. 4.3, wzory 4.3.1–4.3.2, rys. 4.6, Zadanie 4.6.2).
 *  σ_τ ≈ (L/c1)·Δ        (skokowy)
 *  σ_τ ≈ (L/(2c1))·Δ²    (gradientowy),  c1 = c/n1,  Δ = (n1 − n2)/n1
 * Impuls gaussowski zachowuje kształt; szerokość wyjściowa σ = √(σ0² + σ_τ²), energia impulsu zachowana.
 */

const BITS = [0, 0, 1, 0, 0, 1, 1, 0]; // sekwencja z rys. 4.6 (0 1 0 0 1 1) z bitem zera na brzegach
const SLOTS = BITS.length;
const SIGMA0 = 1 / 8; // szerokość impulsu wejściowego w jednostkach okresu bitu T

const FRAME: Frame = { W: 640, H: 300, pad: { top: 16, right: 16, bottom: 44, left: 52 } };
const xPx = scale(0, SLOTS, FRAME.pad.left, FRAME.W - FRAME.pad.right);
const yPx = scale(0, 1.2, FRAME.H - FRAME.pad.bottom, FRAME.pad.top);

function signal(u: number, sigmaT: number) {
  // u — czas w okresach bitu; sigmaT — σ_τ/T
  const s = Math.sqrt(SIGMA0 * SIGMA0 + sigmaT * sigmaT);
  const amp = SIGMA0 / s;
  let v = 0;
  BITS.forEach((b, k) => {
    if (b) v += amp * Math.exp(-((u - (k + 0.5)) ** 2) / (2 * s * s));
  });
  return v;
}

export default function ModalDispersion() {
  const [lenKm, setLenKm] = useState(1);
  const [lgB, setLgB] = useState(7); // log10 B0
  const [n1, setN1] = useState(1.46);
  const [n2, setN2] = useState(1.44);
  const n2e = Math.min(n2, n1 - 0.001);
  const { hover, handlers } = usePointerX(FRAME, 0, SLOTS);

  const B0 = 10 ** lgB;
  const T = 1 / B0;
  const c1 = C_LIGHT / n1;
  const delta = (n1 - n2e) / n1;
  const L = lenKm * 1e3;
  const sStep = (L / c1) * delta;
  const sGrad = (L / (2 * c1)) * delta * delta;

  const series = useMemo(() => {
    const mk = (sig: number) => {
      const pts: [number, number][] = [];
      for (let u = 0; u <= SLOTS + 1e-9; u += 0.02) pts.push([xPx(u), yPx(Math.min(1.2, signal(u, sig)))]);
      return pathOf(pts);
    };
    return [mk(0), mk(sStep / T), mk(sGrad / T)];
  }, [sStep, sGrad, T]);

  const ok = (s: number) => s <= T / 4;
  const xTicks = Array.from({ length: SLOTS + 1 }, (_, i) => ({ px: xPx(i), label: String(i) }));
  const yTicks = [0, 0.5, 1].map((v) => ({ px: yPx(v), label: fmt(v, 1) }));

  return (
    <VizCard
      id="dyspersja-modowa"
      title="Dyspersja modowa: profil skokowy a gradientowy"
      source="Podręcznik, rozdz. 4.3, wzory (4.3.1)–(4.3.2), rys. 4.6, Zadanie 4.6.2"
      intro={
        <>
          Gaussowski impuls po drodze <F>L</F> zachowuje kształt, ale się poszerza: <F>σ<sub>τ</sub> ≈ (L/c₁)·Δ</F> dla profilu skokowego i{' '}
          <F>σ<sub>τ</sub> ≈ (L/2c₁)·Δ²</F> dla gradientowego (<F>c₁ = c/n₁</F>). Sekwencja bitów <F>0 1 0 0 1 1</F> jak na rys. 4.6 — gdy impulsy się
          zleją, w miejscu „0” pojawia się sygnał, który można odczytać jako „1”.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Długość łącza L" value={lenKm} min={0.1} max={20} step={0.1} onChange={setLenKm} display={`${fmt(lenKm, 1)} km`} />
        <VizSlider label="Przepływność B₀" value={lgB} min={5} max={10} step={0.05} onChange={setLgB} display={fmtRate(B0)} />
        <VizSlider label="Wsp. załamania rdzenia n₁" value={n1} min={1.44} max={1.5} step={0.001} onChange={setN1} display={fmt(n1, 3)} />
        <VizSlider label="Wsp. załamania płaszcza n₂" value={n2} min={1.43} max={1.499} step={0.001} onChange={setN2} display={fmt(n2e, 3)} />
      </VizControls>

      <VizLegend
        items={[
          { name: 'impuls nadany', color: VIZ_COLORS[0], dashed: true },
          { name: 'po MMF skokowym', color: VIZ_COLORS[1] },
          { name: 'po MMF gradientowym', color: VIZ_COLORS[2] },
        ]}
      />

      <VizFigure caption={`Oś czasu w okresach bitu T = 1/B₀ = ${fmtTime(T)}. Moc znormalizowana do szczytu impulsu nadanego.`}>
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Impulsy przed i po propagacji w światłowodzie wielomodowym" {...handlers}>
          <Axes frame={FRAME} xTicks={xTicks} yTicks={yTicks} xLabel="Czas t / T" yLabel="Moc P(t) [j. wzgl.]" />
          {BITS.map((b, k) => (
            <text key={k} x={xPx(k + 0.5)} y={FRAME.pad.top + 12} textAnchor="middle" fontSize={13} fill={VIZ_AXIS.strong} fontFamily="monospace">
              {b}
            </text>
          ))}
          {series.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={VIZ_COLORS[i]} strokeWidth={2} strokeDasharray={i === 0 ? '6 4' : undefined} strokeLinejoin="round" />
          ))}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={xPx(hover)} x2={xPx(hover)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              {[0, sStep / T, sGrad / T].map((s, i) => (
                <circle key={i} cx={xPx(hover)} cy={yPx(Math.min(1.2, signal(hover, s)))} r={4.5} fill={VIZ_COLORS[i]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
              ))}
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={['Profil', 'σ_τ', 'σ_τ / T', hover !== null ? `P(t = ${fmt(hover, 2)} T)` : 'Impulsy']}
        rows={[
          [<><Dot color={VIZ_COLORS[1]} />skokowy · (L/c₁)·Δ</>, <span className="font-mono">{fmtTime(sStep)}</span>, <span className="font-mono">{fmt(sStep / T, 3)}</span>, hover !== null ? <span className="font-mono">{fmt(signal(hover, sStep / T), 3)}</span> : ok(sStep) ? 'rozróżnialne' : 'nierozróżnialne'],
          [<><Dot color={VIZ_COLORS[2]} />gradientowy · (L/2c₁)·Δ²</>, <span className="font-mono">{fmtTime(sGrad)}</span>, <span className="font-mono">{fmt(sGrad / T, 3)}</span>, hover !== null ? <span className="font-mono">{fmt(signal(hover, sGrad / T), 3)}</span> : ok(sGrad) ? 'rozróżnialne' : 'nierozróżnialne'],
        ]}
      />
      <VizNote>
        Δ = (n₁ − n₂)/n₁ = {fmt(delta, 4)}, c₁ = c/n₁ = {fmt(c1 / 1e8, 3)}·10⁸ m/s. Stosunek σ<sub>τ,skok</sub>/σ<sub>τ,grad</sub> = 2/Δ ≈ {fmt(2 / delta, 0)}. Za
        „rozróżnialne” uznajemy σ<sub>τ</sub> ≤ T/4 (kryterium z modułu 2). Zadanie 4.6.2: L = 10 km, n₁ = 1,46, n₂ = 1,44 → σ<sub>τ</sub> ≈ 667 ns (skokowy)
        i ≈ 4,6 ns (gradientowy). Impuls nadany ma szerokość σ₀ = T/8 (założenie wizualizacji).
      </VizNote>
    </VizCard>
  );
}
