import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from '../ui';
import { ChartFrame, Sub, clamp, fmt, fmtFixed, pathFrom, svgPointerX } from './common';

/**
 * Tranzystor MOSFET z kanałem typu n — podręcznik, rozdz. 7.2, rys. 7.4–7.8.
 * Model kwadratowy (tabela 7.1: „kwadratowy przebieg charakterystyki przejściowej”):
 *   nienasycenie: I_D = K[2(U_GS − U_T)U_DS − U_DS²],  nasycenie (U_DS ≥ U_GS − U_T): I_D = K(U_GS − U_T)².
 * Przyjęto U_T = 1 V, K = 0,5 mA/V².
 */

export const UT = 1;
export const K = 0.5; // mA/V²

export function drainCurrent(ugs: number, uds: number) {
  const vov = ugs - UT;
  if (vov <= 0) return 0;
  if (uds < vov) return K * (2 * vov * uds - uds * uds);
  return K * vov * vov;
}

const FAMILY = [2, 3, 4, 5];
const UDS_MAX = 6;
const ID_MAX = 10;

const W = 640;
const HGT = 320;
const PAD = { top: 16, right: 16, bottom: 44, left: 56 };
const xPx = (v: number) => PAD.left + (v / UDS_MAX) * (W - PAD.left - PAD.right);
const yPx = (mA: number) => HGT - PAD.bottom - (clamp(mA, 0, ID_MAX) / ID_MAX) * (HGT - PAD.top - PAD.bottom);

const curve = (ugs: number) => pathFrom(Array.from({ length: 241 }, (_, i) => [xPx((i / 240) * UDS_MAX), yPx(drainCurrent(ugs, (i / 240) * UDS_MAX))] as [number, number]));

// przekrój
const CW = 640;
const CH = 250;
const SUB_Y = 112;
const XS = 190; // krawędź źródła
const XD = 450; // krawędź drenu

export default function MosfetViz() {
  const [ugs, setUgs] = useState(3.5);
  const [uds, setUds] = useState(1);

  const vov = ugs - UT;
  const id = drainCurrent(ugs, uds);
  const on = vov > 0;
  const saturated = on && uds >= vov;
  const modeText = !on ? 'zatkanie' : saturated ? 'nasycenie' : 'nienasycenie';
  const mode = !on ? <>zatkanie (U<sub>GS</sub> ≤ U<sub>T</sub>)</> : modeText;

  // grubość kanału wzdłuż x (przybliżenie stopniowego kanału)
  const vdsEff = Math.min(uds, Math.max(vov, 0));
  const pinchShift = saturated ? clamp((uds - vov) / 4, 0, 1) * 0.18 : 0;
  const xEnd = XD - pinchShift * (XD - XS);
  const tPx = (xi: number) => {
    if (!on) return 0;
    const q = vov * vov - (vov * vov - (vov - vdsEff) ** 2) * xi;
    return 4.2 * Math.sqrt(Math.max(q, 0));
  };
  const top: [number, number][] = [];
  const bottom: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const xi = i / 60;
    const x = XS + xi * (xEnd - XS);
    top.push([x, SUB_Y]);
    bottom.push([x, SUB_Y + tPx(xi)]);
  }
  const channelD = on ? `${pathFrom(top)}L${bottom.reverse().map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}Z` : '';
  const deplDepth = 26 + 6 * Math.min(ugs, 5);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const x = svgPointerX(e, W);
    setUds(Math.round(clamp(((x - PAD.left) / (W - PAD.left - PAD.right)) * UDS_MAX, 0, UDS_MAX) * 20) / 20);
  };
  const onKeyDown = makeChartKeyHandler(0, UDS_MAX, uds, setUds, { step: 0.1, round: (v) => Math.round(v * 20) / 20 });

  const locus = pathFrom(Array.from({ length: 121 }, (_, i) => {
    const v = (i / 120) * UDS_MAX;
    return [xPx(v), K * v * v <= ID_MAX ? yPx(K * v * v) : NaN] as [number, number];
  }));

  const xTicks = [0, 1, 2, 3, 4, 5, 6].map((v) => ({ px: xPx(v), label: String(v) }));
  const yTicks = [0, 2, 4, 6, 8, 10].map((v) => ({ px: yPx(v), label: String(v) }));
  const nElectrons = on ? Math.round(4 + vov * 2) : 0;

  return (
    <VizCard
      id="mosfet"
      title="Tranzystor MOSFET: kanał inwersyjny i charakterystyka wyjściowa"
      source="Podręcznik, rozdz. 7.2, rys. 7.4–7.8"
      intro={
        <>
          Izolator pod bramką sprawia, że przez bramkę nie płynie prąd. Dodatnie U<sub>GS</sub> indukuje pod izolatorem <b className="text-txt">warstwę inwersyjną</b> z elektronów
          swobodnych, łączącą obszary n<sup>+</sup> źródła i drenu. Wzrost U<sub>DS</sub> zwiększa prąd, ale kanał przy drenie staje się płytszy; gdy zaniknie
          całkowicie, prąd drenu się <b className="text-txt">nasyca</b>. Najedź na charakterystykę, by zmieniać U<sub>DS</sub>.
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Napięcie bramka–źródło U<sub>GS</sub></>} value={ugs} min={0} max={5} step={0.1} onChange={setUgs} display={`${fmtFixed(ugs, 1)} V`} />
        <VizSlider label={<>Napięcie dren–źródło U<sub>DS</sub></>} value={uds} min={0} max={UDS_MAX} step={0.05} onChange={setUds} display={`${fmtFixed(uds, 2)} V`} />
      </VizControls>

      <VizFigure caption={!on ? 'Rys. 7.4 — brak kanału: tranzystor „zatkany”.' : uds === 0 ? <>Rys. 7.5 — kanał jednorodny, U<sub>DS</sub> = 0: brak prądu.</> : saturated ? 'Rys. 7.7 — kanał przy drenie zanikł: nasycenie prądu drenu.' : 'Rys. 7.6 — kanał zwęża się w stronę drenu.'}>
        <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full min-w-[640px] h-auto select-none" role="img" aria-label={`Przekrój tranzystora MOSFET, napięcie bramki ${fmtFixed(ugs, 1)} V, napięcie drenu ${fmtFixed(uds, 2)} V, stan: ${modeText}`}>
          {/* podłoże p */}
          <rect x={40} y={SUB_Y} width={560} height={CH - SUB_Y - 20} fill={VIZ_COLORS[1]} fillOpacity={0.1} stroke={VIZ_COLORS[1]} strokeOpacity={0.5} />
          <text x={590} y={CH - 30} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text}>obszar typu p</text>
          {/* obszar zubożony */}
          {on && (
            <rect x={XS} y={SUB_Y} width={XD - XS} height={deplDepth} fill="none" stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
          )}
          {on && (
            <text x={(XS + XD) / 2} y={SUB_Y + deplDepth + 14} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text}>
              obszar zubożony
            </text>
          )}
          {/* n+ źródło i dren */}
          <rect x={80} y={SUB_Y} width={XS - 80} height={56} rx={8} fill={VIZ_COLORS[0]} fillOpacity={0.28} stroke={VIZ_COLORS[0]} strokeWidth={2} />
          <rect x={XD} y={SUB_Y} width={560 - XD} height={56} rx={8} fill={VIZ_COLORS[0]} fillOpacity={0.28} stroke={VIZ_COLORS[0]} strokeWidth={2} />
          <text x={(80 + XS) / 2} y={SUB_Y + 34} textAnchor="middle" fontSize={14} fill={VIZ_AXIS.strong} fontWeight={600}>n⁺</text>
          <text x={(XD + 560) / 2} y={SUB_Y + 34} textAnchor="middle" fontSize={14} fill={VIZ_AXIS.strong} fontWeight={600}>n⁺</text>
          {/* kanał inwersyjny */}
          {on && <path d={channelD} fill={VIZ_COLORS[0]} fillOpacity={0.75} />}
          {on &&
            uds > 0 &&
            Array.from({ length: nElectrons }, (_, i) => {
              const xi = (i + 0.5) / nElectrons;
              const x = XS + xi * (xEnd - XS);
              return <circle key={i} cx={x} cy={SUB_Y + Math.max(2, tPx(xi) / 2)} r={2.6} fill={VIZ_AXIS.surface} />;
            })}
          {/* izolator i bramka */}
          <rect x={XS - 10} y={SUB_Y - 14} width={XD - XS + 20} height={14} fill={VIZ_AXIS.text} fillOpacity={0.25} stroke={VIZ_AXIS.text} />
          <rect x={XS - 10} y={SUB_Y - 40} width={XD - XS + 20} height={26} rx={3} fill={VIZ_COLORS[3]} fillOpacity={0.35} stroke={VIZ_COLORS[3]} strokeWidth={2} />
          <text x={(XS + XD) / 2} y={SUB_Y - 22} textAnchor="middle" fontSize={13} fill={VIZ_AXIS.strong}>Bramka (G)</text>
          <text x={XD + 18} y={SUB_Y - 4} fontSize={11} fill={VIZ_AXIS.text}>izolator</text>
          {/* elektrody S, D */}
          <rect x={110} y={SUB_Y - 16} width={50} height={16} fill={VIZ_AXIS.text} fillOpacity={0.5} />
          <rect x={480} y={SUB_Y - 16} width={50} height={16} fill={VIZ_AXIS.text} fillOpacity={0.5} />
          <text x={135} y={SUB_Y - 24} textAnchor="middle" fontSize={13} fill={VIZ_AXIS.strong}>Źródło (S)</text>
          <text x={505} y={SUB_Y - 24} textAnchor="middle" fontSize={13} fill={VIZ_AXIS.strong}>Dren (D)</text>
          {/* napięcia */}
          <text x={(XS + XD) / 2} y={22} textAnchor="middle" fontSize={13} fill={VIZ_AXIS.text} fontFamily="monospace">
            U<Sub>GS</Sub> = {fmtFixed(ugs, 1)} V
          </text>
          <text x={505} y={22} textAnchor="middle" fontSize={13} fill={VIZ_AXIS.text} fontFamily="monospace">
            U<Sub>DS</Sub> = {fmtFixed(uds, 2)} V
          </text>
          <text x={505} y={40} textAnchor="middle" fontSize={13} fill={id > 0 ? VIZ_AXIS.strong : VIZ_AXIS.text} fontFamily="monospace">
            I<Sub>D</Sub> = {fmt(id, 2)} mA
          </text>
        </svg>
      </VizFigure>

      <div className="mt-4" />
      <VizLegend
        items={[
          ...FAMILY.map((v, i) => ({ name: <>U<sub>GS</sub> = {v} V</>, color: VIZ_COLORS[i] })),
          { name: <>bieżące U<sub>GS</sub> = {fmtFixed(ugs, 1)} V</>, color: VIZ_COLORS[4] },
          { name: <>granica nasycenia U<sub>DS</sub> = U<sub>GS</sub> − U<sub>T</sub></>, color: VIZ_AXIS.text, dashed: true },
        ]}
      />
      <VizFigure caption={<>Rys. 7.8 — na lewo od linii przerywanej obszar nienasycenia (I<sub>D</sub> rośnie z U<sub>DS</sub>), na prawo obszar nasycenia (I<sub>D</sub> ≈ const).</>}>
        <svg
          viewBox={`0 0 ${W} ${HGT}`}
          className="w-full min-w-[640px] h-auto select-none touch-pan-y"
          role="img"
          aria-label="Charakterystyki wyjściowe MOSFET: prąd drenu w funkcji napięcia dren-źródło dla kilku napięć bramki"
          tabIndex={0}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onKeyDown={onKeyDown}
        >
          <ChartFrame W={W} H={HGT} pad={PAD} xTicks={xTicks} yTicks={yTicks} xLabel={<>Napięcie dren–źródło U<Sub>DS</Sub> [V]</>} yLabel={<>Prąd drenu I<Sub>D</Sub> [mA]</>} />
          <path d={locus} fill="none" stroke={VIZ_AXIS.text} strokeWidth={1.5} strokeDasharray="6 4" />
          {FAMILY.map((v, i) => (
            <path key={v} d={curve(v)} fill="none" stroke={VIZ_COLORS[i]} strokeWidth={2} />
          ))}
          {on && <path d={curve(ugs)} fill="none" stroke={VIZ_COLORS[4]} strokeWidth={2.5} />}
          <g pointerEvents="none">
            <line x1={xPx(uds)} x2={xPx(uds)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
            <circle cx={xPx(uds)} cy={yPx(id)} r={5} fill={VIZ_COLORS[4]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
          </g>
        </svg>
      </VizFigure>

      <VizReadout
        head={['Obszar pracy', <>U<sub>GS</sub> − U<sub>T</sub></>, <>I<sub>D</sub></>, 'Wzór']}
        rows={[
          [
            mode,
            <span className="font-mono">{fmtFixed(Math.max(vov, 0), 2)} V</span>,
            <span className="font-mono">{fmt(id, 3)} mA</span>,
            !on ? (
              <>I<sub>D</sub> = 0</>
            ) : saturated ? (
              <>I<sub>D</sub> = K(U<sub>GS</sub> − U<sub>T</sub>)²</>
            ) : (
              <>I<sub>D</sub> = K[2(U<sub>GS</sub> − U<sub>T</sub>)U<sub>DS</sub> − U<sub>DS</sub>²]</>
            ),
          ],
        ]}
      />

      <VizNote>
        Podręcznik (rys. 7.7) opisuje nasycenie słowami „napięcie bramki równe napięciu drenu” (U<sub>DS</sub> = U<sub>GS</sub>) — to uproszczenie pomijające napięcie
        progowe. Dokładniej kanał przy drenie zanika, gdy U<sub>GD</sub> = U<sub>GS</sub> − U<sub>DS</sub> spada do U<sub>T</sub>, czyli przy U<sub>DS</sub> = U<sub>GS</sub> − U<sub>T</sub>.
        Przyjęto U<sub>T</sub> = 1 V, K = 0,5 mA/V²; skrócenie kanału w nasyceniu jest poglądowe (w modelu prąd nasycenia jest stały).
      </VizNote>
    </VizCard>
  );
}
