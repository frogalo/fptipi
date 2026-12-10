import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from '../ui';
import { C, Dot, F, fmt, fmtFreqMHz, fmtLen } from './shared';

/**
 * Strefy Fresnela (podręcznik, rozdz. 3.4, rys. 3.12, wzór 3.4.8):
 *   R_n = √(n·λ·d1·d2 / (d1 + d2)),  D = d1 + d2,  R_1max = ½·√(λ·D) dla d1 = d2.
 */

const W = 600;
const HGT = 270;
const X0 = 50;
const X1 = 550;
const LOS_Y = 128;
const HALF = 100; // px odpowiadające skali pionowej

const radius = (n: number, lambda: number, d1: number, D: number) => (d1 <= 0 || d1 >= D ? 0 : Math.sqrt((n * lambda * d1 * (D - d1)) / D));

function niceStep(range: number) {
  const raw = range / 200;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 2 ? 1 : m < 5 ? 2 : 5) * p;
}

export default function FresnelZone() {
  const [fMHz, setFMHz] = useState(2412);
  const [D, setD] = useState(200);
  const [d1Raw, setD1] = useState(50);
  const [obstRaw, setObst] = useState(-3);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const d1 = Math.min(d1Raw, D);
  const lambda = C / (fMHz * 1e6);
  // stała skala pionowa: promień 2. strefy przy 300 MHz (λ = 1 m) w środku łącza
  const vScale = Math.sqrt((2 * 1 * D) / 4) * 1.05;
  const py = (m: number) => (m / vScale) * HALF;
  const px = (x: number) => X0 + (x / D) * (X1 - X0);

  const obstMin = -Math.ceil(vScale);
  const obstMax = Math.ceil(vScale * 0.4);
  const obstStep = niceStep(obstMax - obstMin);
  const obst = Math.min(obstMax, Math.max(obstMin, obstRaw));

  const zonePath = (n: number) => {
    const N = 160;
    const upper: string[] = [];
    const lower: string[] = [];
    for (let i = 0; i <= N; i++) {
      const x = (i / N) * D;
      const r = radius(n, lambda, x, D);
      upper.push(`${px(x).toFixed(1)},${(LOS_Y - py(r)).toFixed(1)}`);
      lower.push(`${px(x).toFixed(1)},${(LOS_Y + py(r)).toFixed(1)}`);
    }
    return `M${upper.join('L')}L${lower.reverse().join('L')}Z`;
  };

  const r1 = radius(1, lambda, d1, D);
  const r2 = radius(2, lambda, d1, D);
  const r1max = 0.5 * Math.sqrt(lambda * D);
  const clearance = -obst; // odległość od LOS do wierzchołka przeszkody (w dół)

  let status: string;
  if (clearance <= 0) status = 'przeszkoda przesłania linię bezpośredniej widoczności';
  else if (clearance < r1) status = `przeszkoda wchodzi w 1. strefę Fresnela (zajmuje ${fmt(100 * (1 - clearance / r1), 0)} % jej promienia) — łącze zagrożone`;
  else if (clearance < r2) status = '1. strefa Fresnela wolna (przeszkoda dopiero w 2. strefie) — warunek podręcznika spełniony';
  else status = '1. i 2. strefa Fresnela wolne od przeszkód';

  const groundY = HGT - 34;
  const obstTopY = Math.max(6, LOS_Y - py(obst));
  const obstW = 16;

  const onMove = (e: React.PointerEvent<SVGSVGElement>, down: boolean) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const x = Math.min(D, Math.max(0, ((sx - X0) / (X1 - X0)) * D));
    setHoverX(x);
    if (down || e.buttons > 0) setD1(Math.round(x));
  };
  const onKeyDown = makeChartKeyHandler(0, D, hoverX ?? d1, (x) => {
    setHoverX(x);
    setD1(Math.round(x));
  }, { step: Math.max(1, Math.round(D / 50)) });

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <VizCard
      id="fresnel"
      title="Strefy Fresnela i przeszkoda na trasie łącza"
      source="Podręcznik, rozdz. 3.4, rys. 3.12, wzór (3.4.8)"
      intro={
        <>
          Obszar przenoszenia energii między anteną nadawczą a odbiorczą ma kształt elipsoidy obrotowej o promieniu{' '}
          <F>R<sub>n</sub> = √(n·λ·d₁·d₂ / (d₁ + d₂))</F>. Im <b className="text-txt">wyższa częstotliwość</b>, tym elipsoida
          <b className="text-txt"> smuklejsza</b>. Łącze projektuje się tak, aby <b className="text-txt">cała 1. strefa Fresnela była wolna od przeszkód</b>. Kliknij
          lub przeciągnij po rysunku, żeby przesunąć przeszkodę.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Częstotliwość f" value={fMHz} min={300} max={6000} step={2} onChange={setFMHz} display={fmtFreqMHz(fMHz)} />
        <VizSlider label="Odległość anten D" value={D} min={50} max={5000} step={10} onChange={setD} display={fmtLen(D, 4)} />
        <VizSlider label={<>Położenie przeszkody d₁ (od nadajnika)</>} value={d1} min={0} max={D} step={1} onChange={setD1} display={`${fmt(d1, 0)} m`} />
        <VizSlider
          label="Wierzchołek przeszkody względem linii widoczności"
          value={obst}
          min={obstMin}
          max={obstMax}
          step={obstStep}
          onChange={setObst}
          display={`${obst > 0 ? '+' : ''}${fmt(obst, 2)} m`}
        />
      </VizControls>

      <VizLegend
        items={[
          { name: '1. strefa Fresnela (n = 1)', color: VIZ_COLORS[0] },
          { name: '2. strefa Fresnela (n = 2)', color: VIZ_COLORS[1], dashed: true },
          { name: 'linia bezpośredniej widoczności', color: VIZ_COLORS[2] },
        ]}
      />
      <VizFigure caption={`Skala pionowa przesadzona i stała dla danego D (pełna wysokość ≈ ±${fmt(vScale, 1)} m), żeby było widać, jak elipsoida smukleje ze wzrostem f.`}>
        <svg
          viewBox={`0 0 ${W} ${HGT}`}
          className="w-full h-auto select-none touch-pan-y cursor-crosshair"
          style={{ minWidth: W }}
          role="img"
          aria-label="Przekrój pierwszej i drugiej strefy Fresnela między nadajnikiem a odbiornikiem z przeszkodą"
          tabIndex={0}
          onPointerMove={(e) => onMove(e, false)}
          onPointerDown={(e) => onMove(e, true)}
          onKeyDown={onKeyDown}
        >
          <line x1={0} x2={W} y1={groundY} y2={groundY} stroke={VIZ_AXIS.text} />
          {/* maszty */}
          <line x1={X0} x2={X0} y1={groundY} y2={LOS_Y} stroke={VIZ_AXIS.strong} strokeWidth={3} />
          <line x1={X1} x2={X1} y1={groundY} y2={LOS_Y} stroke={VIZ_AXIS.strong} strokeWidth={3} />
          <text x={X0} y={groundY + 18} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong}>Nadajnik</text>
          <text x={X1} y={groundY + 18} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong}>Odbiornik</text>

          <path d={zonePath(2)} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={2} strokeDasharray="6 4" />
          <path d={zonePath(1)} fill={VIZ_COLORS[0]} fillOpacity={0.14} stroke={VIZ_COLORS[0]} strokeWidth={2} />
          <line x1={X0} x2={X1} y1={LOS_Y} y2={LOS_Y} stroke={VIZ_COLORS[2]} strokeWidth={2} />

          {/* przeszkoda */}
          <rect x={px(d1) - obstW / 2} y={obstTopY} width={obstW} height={Math.max(0, groundY - obstTopY)} fill={VIZ_AXIS.strong} opacity={0.55} />
          {/* wymiar R1 w miejscu przeszkody */}
          {r1 > 0 && (
            <g>
              <line x1={px(d1) + obstW} x2={px(d1) + obstW} y1={LOS_Y} y2={LOS_Y - py(r1)} stroke={VIZ_AXIS.strong} />
              <text x={px(d1) + obstW + 4} y={LOS_Y - py(r1) / 2 + 4} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
                R₁ = {fmtLen(r1)}
              </text>
            </g>
          )}
          {/* d1 / d2 */}
          <g fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace" textAnchor="middle">
            <text x={(X0 + px(d1)) / 2} y={groundY - 6}>d₁</text>
            <text x={(px(d1) + X1) / 2} y={groundY - 6}>d₂</text>
          </g>
          {ticks.map((t) => (
            <text key={t} x={px(t * D)} y={HGT - 2} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text} fontFamily="monospace">
              {fmtLen(t * D, 3)}
            </text>
          ))}

          {hoverX != null && (
            <g pointerEvents="none">
              <line x1={px(hoverX)} x2={px(hoverX)} y1={6} y2={groundY} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              <circle cx={px(hoverX)} cy={LOS_Y - py(radius(1, lambda, hoverX, D))} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
              <circle cx={px(hoverX)} cy={LOS_Y - py(radius(2, lambda, hoverX, D))} r={4.5} fill={VIZ_COLORS[1]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
            </g>
          )}
        </svg>
      </VizFigure>

      <p className="text-[15px] mt-3 mb-0">
        Stan łącza: <b className="text-txt">{status}</b>.
      </p>
      <VizReadout
        head={['Wielkość', 'Wzór', 'Wartość']}
        rows={[
          ['długość fali λ', <F>λ = c/f</F>, <span className="font-mono">{fmtLen(lambda)}</span>],
          [<><Dot color={VIZ_COLORS[0]} />R₁ w miejscu przeszkody</>, <F>√(1·λ·d₁·d₂ / D)</F>, <b className="font-mono">{fmtLen(r1)}</b>],
          [<><Dot color={VIZ_COLORS[1]} />R₂ w miejscu przeszkody</>, <F>√(2·λ·d₁·d₂ / D) = √2·R₁</F>, <span className="font-mono">{fmtLen(r2)}</span>],
          ['największy R₁ (d₁ = d₂ = D/2)', <F>R₁ = ½·√(λ·D)</F>, <span className="font-mono">{fmtLen(r1max)}</span>],
          ...(hoverX != null
            ? [[
                `kursor: x = ${fmtLen(hoverX, 3)}`,
                'R₁ / R₂ w tym miejscu',
                <span className="font-mono">
                  {fmtLen(radius(1, lambda, hoverX, D))} / {fmtLen(radius(2, lambda, hoverX, D))}
                </span>,
              ]]
            : []),
        ]}
      />
      <VizNote>
        Linia widoczności pozioma, krzywizna Ziemi pominięta. Domyślne dane: zadanie 3 z rozdz. 3.5 (f = 2412 MHz, D = 200 m, d₁ = 50 m → R₁ ≈ 2,16 m,
        R₂ ≈ 3,05 m). Dla d₁ = 100 m (wersja egzaminacyjna 2018) R₁ ≈ 2,49 m, R₂ ≈ 3,53 m.
      </VizNote>
    </VizCard>
  );
}
