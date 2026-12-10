import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider } from '../ui';
import { Dot, F, LineChart, fmt } from './shared';

/**
 * Graniczna odległość bezpośredniej widoczności (podręcznik, rozdz. 3.2, rys. 3.5, wzór 3.2.1):
 *   d0 = √(2·R_Z)·(√H_N + √H_O),  R_Z ≈ 6400 km.
 */

const RZ = 6400e3; // m — wartość przyjęta w podręczniku
const K = Math.sqrt(2 * RZ); // √(2R_Z) ≈ 3577,7 m^½
const d0km = (hn: number, ho: number) => (K * (Math.sqrt(hn) + Math.sqrt(ho))) / 1000;

const H_MAX = 300;

/* Schemat z przesadzoną krzywizną — tylko poglądowo. */
const SW = 600;
const SH = 200;
const R_PX = 620;
const CX = SW / 2;
const SURF_Y = 110;
const CY = SURF_Y + R_PX;
const H_PX_PER_M = 0.18;

const surf = (phi: number, h = 0): [number, number] => [CX + (R_PX + h) * Math.sin(phi), CY - (R_PX + h) * Math.cos(phi)];

export default function LineOfSight() {
  const [hn, setHn] = useState(25);
  const [ho, setHo] = useState(49);
  const [hover, setHover] = useState<number | null>(null);

  const series = useMemo(() => {
    const a: [number, number][] = [];
    const b: [number, number][] = [];
    for (let h = 0; h <= H_MAX; h += 1) {
      a.push([h, d0km(h, ho)]);
      b.push([h, d0km(h, 0)]);
    }
    return [
      { id: 'ho', color: VIZ_COLORS[0], pts: a },
      { id: 'zero', color: VIZ_COLORS[1], pts: b, dashed: true },
    ];
  }, [ho]);

  const dN = (K * Math.sqrt(hn)) / 1000;
  const dO = (K * Math.sqrt(ho)) / 1000;
  const d0 = dN + dO;

  // schemat
  const hnPx = hn * H_PX_PER_M;
  const hoPx = ho * H_PX_PER_M;
  const bN = Math.acos(R_PX / (R_PX + hnPx));
  const bO = Math.acos(R_PX / (R_PX + hoPx));
  const phiT = (bN - bO) / 2;
  const phiN = phiT - bN;
  const phiO = phiT + bO;
  const topN = surf(phiN, hnPx);
  const topO = surf(phiO, hoPx);
  const tan = surf(phiT);
  const arc = (() => {
    const pts: string[] = [];
    for (let p = -0.5; p <= 0.5001; p += 0.01) {
      const [x, y] = surf(p);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  })();
  const hx = hover ?? hn;

  return (
    <VizCard
      id="zasieg-los"
      title="Zasięg bezpośredniej widoczności anten"
      source="Podręcznik, rozdz. 3.2, rys. 3.5, wzór (3.2.1)"
      intro={
        <>
          Ze względu na krzywiznę Ziemi anteny muszą być podniesione. Graniczna odległość bezpośredniej widoczności:{' '}
          <F>d₀ = √(2R<sub>Z</sub>)·(√H<sub>N</sub> + √H<sub>O</sub>)</F>, gdzie R<sub>Z</sub> ≈ 6400 km. Zasięg rośnie jak{' '}
          <b className="text-txt">pierwiastek</b> z wysokości — czterokrotnie wyższy maszt daje tylko dwa razy dalszy horyzont.
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Wysokość anteny nadawczej H<sub>N</sub></>} value={hn} min={0} max={H_MAX} step={1} onChange={setHn} display={`${hn} m`} />
        <VizSlider label={<>Wysokość anteny odbiorczej H<sub>O</sub></>} value={ho} min={0} max={H_MAX} step={1} onChange={setHo} display={`${ho} m`} />
      </VizControls>

      <VizFigure caption="Schemat poglądowy — krzywizna Ziemi i wysokości masztów mocno przesadzone; proporcje odcinków d_N i d_O zachowane jakościowo.">
        <svg viewBox={`0 0 ${SW} ${SH}`} className="w-full h-auto select-none" style={{ minWidth: SW }} role="img" aria-label="Schemat: dwie anteny na zakrzywionej powierzchni Ziemi i styczna linia widoczności">
          <polyline points={arc} fill="none" stroke={VIZ_AXIS.strong} strokeWidth={2} />
          <text x={CX} y={SURF_Y + 40} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>powierzchnia Ziemi (R_Z ≈ 6400 km)</text>
          {/* maszty */}
          <line x1={surf(phiN)[0]} y1={surf(phiN)[1]} x2={topN[0]} y2={topN[1]} stroke={VIZ_AXIS.strong} strokeWidth={3} />
          <line x1={surf(phiO)[0]} y1={surf(phiO)[1]} x2={topO[0]} y2={topO[1]} stroke={VIZ_AXIS.strong} strokeWidth={3} />
          <text x={topN[0]} y={topN[1] - 8} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong}>N · {hn} m</text>
          <text x={topO[0]} y={topO[1] - 8} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong}>O · {ho} m</text>
          {/* promień styczny */}
          <line x1={topN[0]} y1={topN[1]} x2={tan[0]} y2={tan[1]} stroke={VIZ_COLORS[2]} strokeWidth={2} />
          <line x1={tan[0]} y1={tan[1]} x2={topO[0]} y2={topO[1]} stroke={VIZ_COLORS[3]} strokeWidth={2} />
          <circle cx={tan[0]} cy={tan[1]} r={4} fill={VIZ_AXIS.strong} />
          <text x={(topN[0] + tan[0]) / 2} y={(topN[1] + tan[1]) / 2 - 8} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
            d_N = {fmt(dN, 1)} km
          </text>
          <text x={(topO[0] + tan[0]) / 2} y={(topO[1] + tan[1]) / 2 - 8} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
            d_O = {fmt(dO, 1)} km
          </text>
          <text x={tan[0]} y={tan[1] + 18} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text}>punkt styczności</text>
        </svg>
      </VizFigure>
      <VizLegend
        items={[
          { name: <>odcinek nadajnik–horyzont d<sub>N</sub> = √(2R<sub>Z</sub>H<sub>N</sub>)</>, color: VIZ_COLORS[2] },
          { name: <>odcinek horyzont–odbiornik d<sub>O</sub> = √(2R<sub>Z</sub>H<sub>O</sub>)</>, color: VIZ_COLORS[3] },
        ]}
      />

      <div className="mt-4" />
      <VizLegend
        items={[
          { name: <>d₀ dla H<sub>O</sub> = {ho} m</>, color: VIZ_COLORS[0] },
          { name: <>d₀ dla H<sub>O</sub> = 0 (antena odbiorcza przy ziemi)</>, color: VIZ_COLORS[1], dashed: true },
        ]}
      />
      <VizFigure>
        <LineChart
          ariaLabel="Wykres granicznej odległości bezpośredniej widoczności w funkcji wysokości anteny nadawczej"
          height={300}
          xDomain={[0, H_MAX]}
          yDomain={[0, 140]}
          xTicks={[0, 50, 100, 150, 200, 250, 300].map((v) => ({ v, label: `${v}` }))}
          yTicks={[0, 20, 40, 60, 80, 100, 120, 140].map((v) => ({ v, label: `${v}` }))}
          xTitle="Wysokość anteny nadawczej H_N [m]"
          yTitle="Zasięg d₀ [km]"
          series={series}
          hoverX={hx}
          hoverDots={[
            { id: 'ho', color: VIZ_COLORS[0], y: d0km(hx, ho) },
            { id: 'zero', color: VIZ_COLORS[1], y: d0km(hx, 0) },
          ]}
          onHoverX={(v) => setHover(Math.round(v))}
          onPickX={(v) => setHn(Math.round(v))}
        />
      </VizFigure>

      <VizReadout
        head={[`H_N = ${Math.round(hx)} m`, 'd₀ [km]']}
        rows={[
          [<><Dot color={VIZ_COLORS[0]} />H<sub>O</sub> = {ho} m</>, <b className="font-mono">{fmt(d0km(hx, ho), 1)} km</b>],
          [<><Dot color={VIZ_COLORS[1]} />H<sub>O</sub> = 0 m</>, <span className="font-mono">{fmt(d0km(hx, 0), 1)} km</span>],
        ]}
      />
      <VizReadout
        head={['Bieżące ustawienie suwaków', 'Wartość']}
        rows={[
          [<F>√(2R<sub>Z</sub>) = √(2·6 400 000 m)</F>, <span className="font-mono">{fmt(K, 1)} m<sup>½</sup></span>],
          [<F>√H<sub>N</sub> + √H<sub>O</sub></F>, <span className="font-mono">{fmt(Math.sqrt(hn), 2)} + {fmt(Math.sqrt(ho), 2)} = {fmt(Math.sqrt(hn) + Math.sqrt(ho), 2)} m<sup>½</sup></span>],
          [<F>d₀ = √(2R<sub>Z</sub>)·(√H<sub>N</sub> + √H<sub>O</sub>)</F>, <b className="font-mono">{fmt(d0, 2)} km</b>],
        ]}
      />
      <VizNote>
        Wzór dotyczy terenu „czystego” — bez zabudowań i wzniesień; w praktyce wykonuje się projekt hipsometryczny terenu. Podręcznik nie uwzględnia
        refrakcji troposferycznej (zastępczego promienia Ziemi), więc i tu jej nie ma. Domyślne wartości (25 m i 49 m) to zadanie 1 z rozdz. 3.5.
        Kliknij wykres, żeby ustawić H<sub>N</sub>.
      </VizNote>
    </VizCard>
  );
}
