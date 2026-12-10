import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle, makeChartKeyHandler } from '../ui';
import { ChartFrame, K_EV, Sub, Swatch, clamp, fmt, fmtFixed, pathFrom, svgPointerX } from './common';

/**
 * Tranzystor bipolarny — charakterystyki prądowo-napięciowe, podręcznik rozdz. 7.1, rys. 7.3, wzory (7.1.1) I_E = I_C + I_B, (7.1.2) β = I_C / I_B.
 * Model poglądowy (nie z podręcznika): I_B = I_sB(e^{U_BE/U_T} − 1), I_C = β·I_B·(1 − e^{−U_CE/0,08 V})·(1 + U_CE/U_A), U_A = 80 V.
 */

const UT = K_EV * 300;
const ISB = 1e-16; // A
const UA = 80; // V
const IB_LIST = [0, 10, 20, 30, 40]; // µA — krzywe 0…4 z rys. 7.3b

type View = 'out' | 'in';

const W = 640;
const HGT = 340;
const PAD = { top: 16, right: 72, bottom: 44, left: 56 };

/** I_C [mA] dla I_B [µA] i U_CE [V]. */
export const icOut = (beta: number, ibUa: number, uce: number) => beta * ibUa * 1e-3 * (1 - Math.exp(-uce / 0.08)) * (1 + uce / UA);
/** I_B [µA] dla U_BE [V]. */
export const ibIn = (ube: number) => ISB * (Math.exp(ube / UT) - 1) * 1e6;

function niceMax(v: number) {
  const steps = [1, 2, 2.5, 5, 10];
  const e = 10 ** Math.floor(Math.log10(v));
  return (steps.find((s) => s * e >= v) ?? 10) * e;
}

export default function BjtCharacteristics() {
  const [beta, setBeta] = useState(100);
  const [view, setView] = useState<View>('out');
  const [hoverX, setHoverX] = useState<number | null>(null);

  const X_MAX = view === 'out' ? 10 : 0.8;
  const yMax = view === 'out' ? niceMax(icOut(beta, 40, 10) * 1.05) : 10;
  const xPx = (v: number) => PAD.left + (v / X_MAX) * (W - PAD.left - PAD.right);
  const yPx = (mA: number) => HGT - PAD.bottom - (clamp(mA, 0, yMax * 1.02) / yMax) * (HGT - PAD.top - PAD.bottom);

  const hx = hoverX ?? (view === 'out' ? 5 : 0.65);

  const curves =
    view === 'out'
      ? IB_LIST.map((ib, i) => ({
          key: ib,
          color: VIZ_COLORS[i],
          d: pathFrom(Array.from({ length: 401 }, (_, k) => [xPx((k / 400) * X_MAX), yPx(icOut(beta, ib, (k / 400) * X_MAX))] as [number, number])),
          at: icOut(beta, ib, hx),
          ib,
        }))
      : [
          (() => {
            const pts: [number, number][] = [];
            for (let k = 0; k <= 400; k++) {
              const v = (k / 400) * X_MAX;
              const ic = beta * ibIn(v) * 1e-3;
              if (ic > yMax * 1.02) break;
              pts.push([xPx(v), yPx(ic)]);
            }
            return { key: -1, color: VIZ_COLORS[0], d: pathFrom(pts), at: beta * ibIn(hx) * 1e-3, ib: ibIn(hx) };
          })(),
        ];

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const x = svgPointerX(e, W);
    setHoverX(clamp(((x - PAD.left) / (W - PAD.left - PAD.right)) * X_MAX, 0, X_MAX));
  };
  const onKeyDown = makeChartKeyHandler(0, X_MAX, hx, setHoverX);

  const xTicks = (view === 'out' ? [0, 2, 4, 6, 8, 10] : [0, 0.2, 0.4, 0.6, 0.8]).map((v) => ({ px: xPx(v), label: fmt(v, 1) }));
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ px: yPx(f * yMax), label: fmt(f * yMax, 2) }));

  return (
    <VizCard
      id="bjt"
      title="Tranzystor bipolarny: charakterystyki prądu kolektora"
      source="Podręcznik, rozdz. 7.1, rys. 7.3, wzory (7.1.1)–(7.1.2)"
      intro={
        <>
          Gdy napięcie baza–emiter przekroczy napięcie przewodzenia złącza, do bazy wpływa prąd I<sub>B</sub>, a prąd kolektora jest
          β-krotnie większy: {String.raw`\(\beta=\frac{I_C}{I_B}\)`} (zwykle ok. 100). Prąd emitera dzieli się na oba: {String.raw`\(I_E=I_C+I_B\)`}.
          I<sub>C</sub> zależy od I<sub>B</sub>, a tylko słabo od U<sub>CE</sub> — stąd prawie poziome krzywe na charakterystyce wyjściowej.
        </>
      }
    >
      <VizControls>
        <div className="flex flex-col gap-1">
          <span>Charakterystyka</span>
          <VizToggle
            label="Rodzaj charakterystyki"
            value={view}
            onChange={(v) => {
              setView(v);
              setHoverX(null);
            }}
            options={[
              { value: 'in', label: 'a) IC(UBE)' },
              { value: 'out', label: 'b) IC(UCE)' },
            ]}
          />
        </div>
        <VizSlider label="Wzmocnienie prądowe β" value={beta} min={20} max={300} step={5} onChange={setBeta} />
      </VizControls>

      <VizLegend
        items={
          view === 'out'
            ? IB_LIST.map((ib, i) => ({ name: <>I<sub>B</sub> = {ib} µA</>, color: VIZ_COLORS[i] }))
            : [{ name: <>I<sub>C</sub> = β·I<sub>B</sub>(U<sub>BE</sub>)</>, color: VIZ_COLORS[0] }]
        }
      />

      <VizFigure caption={view === 'out' ? 'Rys. 7.3b — rodzina charakterystyk wyjściowych dla kolejnych prądów bazy.' : 'Rys. 7.3a — prąd kolektora w funkcji napięcia baza–emiter (wykładniczo, jak prąd złącza p–n).'}>
        <svg
          viewBox={`0 0 ${W} ${HGT}`}
          className="w-full min-w-[640px] h-auto select-none touch-pan-y"
          role="img"
          aria-label={view === 'out' ? 'Charakterystyki wyjściowe tranzystora bipolarnego' : 'Charakterystyka prądu kolektora w funkcji napięcia baza-emiter'}
          tabIndex={0}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onKeyDown={onKeyDown}
        >
          <ChartFrame
            W={W}
            H={HGT}
            pad={PAD}
            xTicks={xTicks}
            yTicks={yTicks}
            xLabel={view === 'out' ? <>Napięcie kolektor–emiter U<Sub>CE</Sub> [V]</> : <>Napięcie baza–emiter U<Sub>BE</Sub> [V]</>}
            yLabel={<>Prąd kolektora I<Sub>C</Sub> [mA]</>}
          />
          {curves.map((c) => (
            <path key={c.key} d={c.d} fill="none" stroke={c.color} strokeWidth={2} />
          ))}
          {view === 'out' &&
            curves.map((c) => (
              <text key={`l${c.key}`} x={W - PAD.right + 6} y={yPx(icOut(beta, c.ib, X_MAX)) + 4} fontSize={12} fill={c.color} fontFamily="monospace">
                {c.ib === 0 ? <>I<Sub>B</Sub> = 0</> : `${c.ib} µA`}
              </text>
            ))}
          <g pointerEvents="none">
            <line x1={xPx(hx)} x2={xPx(hx)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
            {curves.map((c) => (c.at <= yMax * 1.02 ? <circle key={`p${c.key}`} cx={xPx(hx)} cy={yPx(c.at)} r={4.5} fill={c.color} stroke={VIZ_AXIS.surface} strokeWidth={2} /> : null))}
          </g>
        </svg>
      </VizFigure>

      <VizReadout
        head={[view === 'out' ? <>U<sub>CE</sub> = {fmtFixed(hx, 2)} V</> : <>U<sub>BE</sub> = {fmtFixed(hx, 3)} V</>, <>I<sub>B</sub></>, <>I<sub>C</sub></>, <>I<sub>E</sub> = I<sub>C</sub> + I<sub>B</sub></>]}
        rows={curves.map((c) => [
          <Swatch color={c.color} />,
          <span className="font-mono">{fmt(c.ib, 2)} µA</span>,
          <span className="font-mono">{fmt(c.at, 3)} mA</span>,
          <span className="font-mono">{fmt(c.at + c.ib * 1e-3, 3)} mA</span>,
        ])}
      />

      <VizNote>
        Kształt krzywych to model poglądowy: krótki zakres nasycenia przy U<sub>CE</sub> &lt; ok. 0,2 V i lekkie nachylenie w obszarze aktywnym (U<sub>A</sub> = 80 V);
        prąd bazy I<sub>B</sub> = I<sub>sB</sub>(e<sup>U<sub>BE</sub>/U<sub>T</sub></sup> − 1), I<sub>sB</sub> = 10⁻¹⁶ A. Dla tranzystora n–p–n nośnikami prądu kolektora są
        elektrony, dla p–n–p — dziury (kierunki napięć i prądów przeciwne). Baza musi być cienka, aby nośniki nie rekombinowały w niej przed dotarciem do kolektora.
      </VizNote>
    </VizCard>
  );
}
