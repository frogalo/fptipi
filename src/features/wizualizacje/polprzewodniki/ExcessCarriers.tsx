import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle, makeChartKeyHandler } from '../ui';
import { ChartFrame, clamp, fmt, fmtFixed, pathFrom, svgPointerX } from './common';

/**
 * Generacja i rekombinacja (bezpośrednia / pośrednia) oraz powrót do równowagi nośników nadmiarowych —
 * podręcznik, rozdz. 6.5, rys. 6.5 i 6.6. Czas życia τ i droga dyfuzji L: koncentracja nadmiarowa maleje e-krotnie.
 */

type Mech = 'direct' | 'indirect';
type Domain = 't' | 'x';

const W = 640;
const HGT = 300;
const PAD = { top: 16, right: 16, bottom: 44, left: 56 };
const SW = 300;
const SH = 220;

export default function ExcessCarriers() {
  const [mech, setMech] = useState<Mech>('direct');
  const [domain, setDomain] = useState<Domain>('t');
  const [tau, setTau] = useState(10); // µs
  const [L, setL] = useState(50); // µm
  const [hover, setHover] = useState<number | null>(null);

  const scale = domain === 't' ? tau : L;
  const X_MAX = domain === 't' ? 100 : 500;
  const unit = domain === 't' ? 'µs' : 'µm';
  const xPx = (v: number) => PAD.left + (v / X_MAX) * (W - PAD.left - PAD.right);
  const yPx = (r: number) => HGT - PAD.bottom - r * (HGT - PAD.top - PAD.bottom);

  const d = pathFrom(
    Array.from({ length: 301 }, (_, i) => {
      const v = (i / 300) * X_MAX;
      return [xPx(v), yPx(Math.exp(-v / scale))] as [number, number];
    }),
  );

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const x = svgPointerX(e, W);
    setHover(clamp(((x - PAD.left) / (W - PAD.left - PAD.right)) * X_MAX, 0, X_MAX));
  };

  const hv = hover ?? scale;
  const onKeyDown = makeChartKeyHandler(0, X_MAX, hv, setHover);
  const ratio = Math.exp(-hv / scale);

  const xTicks = Array.from({ length: 6 }, (_, i) => (i * X_MAX) / 5).map((v) => ({ px: xPx(v), label: fmt(v, 0) }));
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((v) => ({ px: yPx(v), label: `${fmt(v * 100, 0)}%` }));

  // schemat pasmowy (rys. 6.5 / 6.6)
  const ecY = 50;
  const evY = 170;
  const etY = 110;
  const arrow = (x: number, y1: number, y2: number, color: string) => (
    <line x1={x} x2={x} y1={y1} y2={y2} stroke={color} strokeWidth={2} markerEnd={`url(#ec-arr-${color === VIZ_COLORS[0] ? 'g' : 'r'})`} />
  );

  return (
    <VizCard
      id="nadmiarowe"
      title="Generacja, rekombinacja i nośniki nadmiarowe"
      source="Podręcznik, rozdz. 6.5, rys. 6.5 i 6.6"
      intro={
        <>
          Po wyłączeniu czynnika zakłócającego (np. światła) koncentracja nośników nadmiarowych wraca do równowagi. <b className="text-txt">Czas życia τ</b> to
          czas, po którym maleje e-krotnie (o ok. 63%); <b className="text-txt">droga dyfuzji L</b> — odległość, na której maleje e-krotnie przy stałym
          wstrzykiwaniu. Generacja pośrednia przez centrum generacyjno-rekombinacyjne przyspiesza oba procesy, więc skraca czas życia.
        </>
      }
    >
      <VizControls>
        <div className="flex flex-col gap-1">
          <span>Mechanizm (schemat)</span>
          <VizToggle
            label="Mechanizm"
            value={mech}
            onChange={setMech}
            options={[
              { value: 'direct', label: 'bezpośredni' },
              { value: 'indirect', label: 'pośredni' },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span>Wykres</span>
          <VizToggle
            label="Zmienna na osi"
            value={domain}
            onChange={(v) => {
              setDomain(v);
              setHover(null);
            }}
            options={[
              { value: 't', label: 'w czasie' },
              { value: 'x', label: 'w głąb' },
            ]}
          />
        </div>
        {domain === 't' ? (
          <VizSlider label="Czas życia τ" value={tau} min={1} max={50} step={1} onChange={setTau} display={`${tau} µs`} />
        ) : (
          <VizSlider label="Droga dyfuzji L" value={L} min={10} max={250} step={5} onChange={setL} display={`${L} µm`} />
        )}
      </VizControls>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] gap-4">
        <VizFigure caption={mech === 'direct' ? 'Rys. 6.5 — przejścia pasmo–pasmo' : 'Rys. 6.6 — przejścia dwuetapowe przez poziom głęboki Eₜ'}>
          <svg viewBox={`0 0 ${SW} ${SH}`} className="w-full h-auto" role="img" aria-label={mech === 'direct' ? 'Schemat generacji i rekombinacji bezpośredniej' : 'Schemat generacji i rekombinacji pośredniej przez centrum generacyjno-rekombinacyjne'}>
            <defs>
              {(['g', 'r'] as const).map((k) => (
                <marker key={k} id={`ec-arr-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill={k === 'g' ? VIZ_COLORS[0] : VIZ_COLORS[1]} />
                </marker>
              ))}
            </defs>
            <rect x={20} y={ecY - 30} width={260} height={30} fill={VIZ_AXIS.grid} fillOpacity={0.4} />
            <rect x={20} y={evY} width={260} height={30} fill={VIZ_AXIS.grid} fillOpacity={0.4} />
            <line x1={20} x2={280} y1={ecY} y2={ecY} stroke={VIZ_AXIS.strong} strokeWidth={1.5} />
            <line x1={20} x2={280} y1={evY} y2={evY} stroke={VIZ_AXIS.strong} strokeWidth={1.5} />
            <text x={26} y={ecY - 10} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">E<tspan baselineShift="sub" fontSize={9}>c</tspan></text>
            <text x={26} y={evY + 20} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">E<tspan baselineShift="sub" fontSize={9}>v</tspan></text>
            {mech === 'direct' ? (
              <g>
                {arrow(110, evY - 2, ecY + 4, VIZ_COLORS[0])}
                {arrow(190, ecY + 2, evY - 4, VIZ_COLORS[1])}
                <circle cx={110} cy={ecY - 8} r={5} fill={VIZ_COLORS[0]} />
                <circle cx={110} cy={evY + 8} r={5} fill={VIZ_AXIS.surface} stroke={VIZ_COLORS[0]} strokeWidth={2} />
                <text x={104} y={etY + 4} textAnchor="end" fontSize={12} fill={VIZ_COLORS[0]}>generacja</text>
                <text x={196} y={etY + 4} fontSize={12} fill={VIZ_COLORS[1]}>rekombinacja</text>
              </g>
            ) : (
              <g>
                <line x1={60} x2={240} y1={etY} y2={etY} stroke={VIZ_COLORS[2]} strokeWidth={2} strokeDasharray="6 4" />
                <text x={246} y={etY + 4} fontSize={12} fill={VIZ_COLORS[2]} fontFamily="monospace">Eₜ</text>
                {arrow(90, evY - 2, etY + 4, VIZ_COLORS[0])}
                {arrow(110, etY - 2, ecY + 4, VIZ_COLORS[0])}
                {arrow(190, ecY + 2, etY - 4, VIZ_COLORS[1])}
                {arrow(210, etY + 2, evY - 4, VIZ_COLORS[1])}
                <text x={100} y={SH - 4} textAnchor="middle" fontSize={12} fill={VIZ_COLORS[0]}>generacja</text>
                <text x={200} y={SH - 4} textAnchor="middle" fontSize={12} fill={VIZ_COLORS[1]}>rekombinacja</text>
              </g>
            )}
          </svg>
        </VizFigure>

        <div>
          <VizLegend items={[{ name: domain === 't' ? <>Δn(t)/Δn₀ = e<sup>−t/τ</sup></> : <>Δn(x)/Δn₀ = e<sup>−x/L</sup></>, color: VIZ_COLORS[0] }]} />
          <VizFigure>
            <svg
              viewBox={`0 0 ${W} ${HGT}`}
              className="w-full min-w-[640px] h-auto select-none touch-pan-y"
              role="img"
              aria-label={domain === 't' ? 'Zanik koncentracji nośników nadmiarowych w czasie' : 'Rozkład koncentracji nośników nadmiarowych w głąb półprzewodnika'}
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
                xLabel={domain === 't' ? 'Czas od wyłączenia zakłócenia t [µs]' : 'Odległość od powierzchni x [µm]'}
                yLabel="Δn / Δn₀"
              />
              <line x1={PAD.left} x2={W - PAD.right} y1={yPx(Math.exp(-1))} y2={yPx(Math.exp(-1))} stroke={VIZ_AXIS.text} strokeDasharray="6 4" />
              <text x={W - PAD.right - 4} y={yPx(Math.exp(-1)) - 6} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text}>
                1/e ≈ 36,8%
              </text>
              <line x1={xPx(scale)} x2={xPx(scale)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="6 4" />
              <text x={xPx(scale) + 6} y={PAD.top + 14} fontSize={12} fill={VIZ_AXIS.strong}>
                {domain === 't' ? 'τ' : 'L'}
              </text>
              <path d={d} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} />
              <g pointerEvents="none">
                <circle cx={xPx(hv)} cy={yPx(ratio)} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
              </g>
            </svg>
          </VizFigure>
        </div>
      </div>

      <VizReadout
        head={[domain === 't' ? 't' : 'x', 'Δn / Δn₀', 'Ubyło']}
        rows={[[<span className="font-mono">{fmtFixed(hv, 1)} {unit} ({fmt(hv / scale, 2)}·{domain === 't' ? 'τ' : 'L'})</span>, <span className="font-mono">{fmt(ratio * 100, 1)}%</span>, <span className="font-mono">{fmt((1 - ratio) * 100, 1)}%</span>]]}
      />

      <VizNote>
        Zanik wykładniczy to model dla małego poziomu wstrzykiwania (taki przypadek analizuje podręcznik). Rekombinacja w Si i Ge wydziela energię głównie jako
        ciepło, w GaAs — jako światło.
      </VizNote>
    </VizCard>
  );
}
