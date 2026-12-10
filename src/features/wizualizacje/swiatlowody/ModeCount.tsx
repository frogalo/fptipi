import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider } from '../ui';
import { Axes, Dot, F, type Frame, fmt, pathOf, scale, usePointerX } from './common';

/**
 * Częstotliwość znormalizowana i liczba modów (rozdz. 4.1, wzory 4.1.3–4.1.5, Zadanie 4.6.1).
 *  V = (2πa/λ0)·√(n1² − n2²) ≅ (2πa/λ0)·n1·√(2Δ),  Δ = (n1 − n2)/n1
 *  M ≅ V²/2 (skokowy), M ≅ V²/4 (gradientowy, paraboliczny), V < 2,405 → tylko mod HE11
 */

const V_SINGLE = 2.405;
const FRAME: Frame = { W: 640, H: 340, pad: { top: 16, right: 16, bottom: 44, left: 56 } };
const D_MIN = 0;
const D_MAX = 100; // średnica rdzenia 2a [µm]
const Y_MIN = 0; // log10 M
const Y_MAX = 4;

const xPx = scale(D_MIN, D_MAX, FRAME.pad.left, FRAME.W - FRAME.pad.right);
const yPx = scale(Y_MIN, Y_MAX, FRAME.H - FRAME.pad.bottom, FRAME.pad.top);

function vParam(dUm: number, lambdaNm: number, n1: number, n2: number) {
  const a = (dUm / 2) * 1e-6;
  return ((2 * Math.PI * a) / (lambdaNm * 1e-9)) * Math.sqrt(Math.max(n1 * n1 - n2 * n2, 0));
}

function modes(V: number, profile: 'step' | 'grad') {
  if (V < V_SINGLE) return 1;
  return Math.max(1, (V * V) / (profile === 'step' ? 2 : 4));
}

export default function ModeCount() {
  const [d, setD] = useState(50);
  const [lambda, setLambda] = useState(1300);
  const [n1, setN1] = useState(1.46);
  const [n2, setN2] = useState(1.44);
  const n2e = Math.min(n2, n1 - 0.001);
  const { hover, handlers } = usePointerX(FRAME, D_MIN, D_MAX);
  const dShow = hover ?? d;

  const dSingle = (V_SINGLE * lambda * 1e-9) / (Math.PI * Math.sqrt(n1 * n1 - n2e * n2e)) * 1e6; // 2a dla V = 2,405

  const curves = useMemo(() => {
    return (['step', 'grad'] as const).map((p) => {
      const pts: [number, number][] = [];
      for (let x = D_MIN; x <= D_MAX + 1e-9; x += 0.25) {
        const M = modes(vParam(x, lambda, n1, n2e), p);
        pts.push([xPx(x), yPx(Math.min(Y_MAX, Math.log10(M)))]);
      }
      return pathOf(pts);
    });
  }, [lambda, n1, n2e]);

  const V = vParam(dShow, lambda, n1, n2e);
  const delta = (n1 - n2e) / n1;
  const vApprox = ((2 * Math.PI * (dShow / 2) * 1e-6) / (lambda * 1e-9)) * n1 * Math.sqrt(2 * delta);
  const Ms = modes(V, 'step');
  const Mg = modes(V, 'grad');

  const yTicks = [0, 1, 2, 3, 4].map((t) => ({ px: yPx(t), label: ['1', '10', '100', '1000', '10 000'][t] }));
  const xTicks = [0, 9, 20, 50, 62.5, 80, 100].map((t) => ({ px: xPx(t), label: fmt(t, 1) }));

  return (
    <VizCard
      id="mody"
      title="Częstotliwość znormalizowana V i liczba modów"
      source="Podręcznik, rozdz. 4.1, wzory (4.1.3)–(4.1.5), Zadanie 4.6.1"
      intro={
        <>
          <F>V = (2πa/λ₀)·√(n₁² − n₂²) ≅ (2πa/λ₀)·n₁√(2Δ)</F>. Dla <F>V ≫ 1</F> liczba modów wynosi <F>M ≅ V²/2</F> (profil skokowy) lub{' '}
          <F>M ≅ V²/4</F> (gradientowy, paraboliczny — dwa razy mniej). Dla <F>V &lt; 2,405</F> propaguje się tylko mod podstawowy HE₁₁. Najedź na wykres, aby
          odczytać wartości dla innej średnicy rdzenia.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Średnica rdzenia 2a" value={d} min={1} max={100} step={0.5} onChange={setD} display={`${fmt(d, 1)} µm`} />
        <VizSlider label="Długość fali λ₀" value={lambda} min={800} max={1700} step={10} onChange={setLambda} display={`${lambda} nm`} />
        <VizSlider label="Wsp. załamania rdzenia n₁" value={n1} min={1.44} max={1.5} step={0.001} onChange={setN1} display={fmt(n1, 3)} />
        <VizSlider label="Wsp. załamania płaszcza n₂" value={n2} min={1.43} max={1.499} step={0.001} onChange={setN2} display={fmt(n2e, 3)} />
      </VizControls>

      <VizLegend
        items={[
          { name: 'profil skokowy · M ≅ V²/2', color: VIZ_COLORS[0] },
          { name: 'profil gradientowy · M ≅ V²/4', color: VIZ_COLORS[1] },
        ]}
      />

      <VizFigure caption={`Zacieniony obszar: V < 2,405 — światłowód jednomodowy (2a < ${fmt(dSingle, 2)} µm dla λ₀ = ${lambda} nm).`}>
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Liczba modów w funkcji średnicy rdzenia" {...handlers}>
          <rect
            x={xPx(0)}
            y={FRAME.pad.top}
            width={Math.max(0, Math.min(xPx(dSingle), xPx(D_MAX)) - xPx(0))}
            height={FRAME.H - FRAME.pad.top - FRAME.pad.bottom}
            fill={VIZ_AXIS.grid}
            fillOpacity={0.5}
          />
          <Axes frame={FRAME} xTicks={xTicks} yTicks={yTicks} xLabel="Średnica rdzenia 2a [µm]" yLabel="Liczba modów M" />
          {curves.map((p, i) => (
            <path key={i} d={p} fill="none" stroke={VIZ_COLORS[i]} strokeWidth={2} strokeLinejoin="round" />
          ))}
          <line x1={xPx(d)} x2={xPx(d)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.strong} strokeWidth={1} />
          {hover !== null && <line x1={xPx(hover)} x2={xPx(hover)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />}
          {[Ms, Mg].map((M, i) => (
            <circle key={i} cx={xPx(dShow)} cy={yPx(Math.min(Y_MAX, Math.log10(M)))} r={4.5} fill={VIZ_COLORS[i]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
          ))}
        </svg>
      </VizFigure>

      <VizReadout
        head={[`2a = ${fmt(dShow, 1)} µm, λ₀ = ${lambda} nm`, 'Wartość']}
        rows={[
          [<>Δ = (n₁ − n₂)/n₁</>, <span className="font-mono">{fmt(delta, 4)}</span>],
          [<>V = (2πa/λ₀)·√(n₁² − n₂²)</>, <span className="font-mono">{fmt(V, 2)} <span className="text-muted">(przybliżenie n₁√(2Δ): {fmt(vApprox, 2)})</span></span>],
          [<><Dot color={VIZ_COLORS[0]} />M — profil skokowy</>, <span className="font-mono">{V < V_SINGLE ? '1 (HE₁₁)' : `≈ ${fmt(Math.floor(Ms), 0)}`}</span>],
          [<><Dot color={VIZ_COLORS[1]} />M — profil gradientowy</>, <span className="font-mono">{V < V_SINGLE ? '1 (HE₁₁)' : `≈ ${fmt(Math.floor(Mg), 0)}`}</span>],
          ['Rodzaj włókna', V < V_SINGLE ? 'jednomodowe (V < 2,405)' : 'wielomodowe'],
        ]}
      />
      <VizNote>
        Zadanie 4.6.1 (2a = 50 µm, n₁ = 1,46, n₂ = 1,44, λ = 1300 nm) daje V ≈ 29,1 i M ≈ 423 modów w profilu skokowym. Wzory na M są przybliżeniami dla
        V ≫ 1; dla V tuż powyżej 2,405 rzeczywista liczba modów jest mała (kolejne mody wzbudzają się progowo, rys. 4.3).
      </VizNote>
    </VizCard>
  );
}
