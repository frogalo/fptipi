import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { H_J, K_EV, K_J, M0, fmt, fmtSci } from './common';

/**
 * Model pasmowy metal / półprzewodnik / dielektryk — podręcznik, rozdz. 6, rys. 6.1 i tabela 6.1.
 * Koncentracja samoistna ze wzoru (6.1.2) przy uproszczeniu m*e = m*h = m0 (masy efektywne nie są podane w tabeli 6.1).
 */

type MatId = 'Sn' | 'Sb' | 'Te' | 'Ge' | 'Si' | 'Se' | 'S' | 'C';

const MATERIALS: { id: MatId; name: string; eg: number }[] = [
  { id: 'Sn', name: 'Sn', eg: 0.08 },
  { id: 'Sb', name: 'Sb', eg: 0.12 },
  { id: 'Te', name: 'Te', eg: 0.36 },
  { id: 'Ge', name: 'Ge', eg: 0.7 },
  { id: 'Si', name: 'Si', eg: 1.1 },
  { id: 'Se', name: 'Se', eg: 1.7 },
  { id: 'S', name: 'S', eg: 2.5 },
  { id: 'C', name: 'C (diament)', eg: 5.2 },
];

/** Wzór (6.1.2) z m*e = m*h = m0, wynik w m⁻³. */
export function niSimple(eg: number, T: number) {
  const pref = (2 * (2 * Math.PI * K_J * T) ** 1.5) / H_J ** 3 * (M0 * M0) ** 0.75;
  return pref * Math.exp(-eg / (2 * K_EV * T));
}

const W = 640;
const HGT = 300;
const COL_W = 180;
const COL_X = [40, 240, 440];
const BAND_H = 40;
const yE = (e: number) => 236 - e * 30; // E = 0 → wierzchołek pasma walencyjnego

/** Rozmieszczenie kropek w paśmie (rzędy y0 + dy, y0 + dy + 10). */
function dots(n: number, x0: number, y0: number, w: number, dy: number) {
  return Array.from({ length: n }, (_, i) => ({
    x: x0 + 14 + ((i * 29) % (w - 28)),
    y: y0 + dy + (i % 2) * 10,
  }));
}

export default function BandModel() {
  const [mat, setMat] = useState<MatId>('Si');
  const [T, setT] = useState(300);
  const m = MATERIALS.find((x) => x.id === mat)!;
  const isDielectric = m.eg > 3;
  const semiEg = isDielectric ? 1.1 : m.eg;
  const dielEg = isDielectric ? m.eg : 5.2;
  const ni = niSimple(m.eg, T);
  const carriers = Math.max(0, Math.min(12, Math.round((Math.log10(Math.max(ni, 1)) - 10) / 1.4)));

  const rows = useMemo(
    () =>
      MATERIALS.map((x) => [
        <span className={x.id === mat ? 'text-amber font-semibold' : ''}>{x.name}</span>,
        <span className="font-mono">{fmt(x.eg, 2)} eV</span>,
        x.eg > 3 ? 'dielektryk' : 'półprzewodnik',
        <span className="font-mono">{fmtSci(niSimple(x.eg, T), 1)} m⁻³</span>,
      ]),
    [mat, T],
  );

  const cbColor = VIZ_COLORS[0];
  const vbColor = VIZ_COLORS[1];

  const column = (idx: number, kind: 'metal' | 'semi' | 'diel', eg: number, active: boolean) => {
    const x = COL_X[idx];
    const vbTop = yE(0);
    const cbBottom = kind === 'metal' ? yE(-0.6) : yE(eg);
    const cbTop = cbBottom - BAND_H;
    const n = kind === 'metal' ? 10 : active ? carriers : 0;
    return (
      <g key={kind}>
        {active && <rect x={x - 6} y={14} width={COL_W + 12} height={HGT - 46} rx={10} fill="none" stroke={VIZ_AXIS.strong} strokeOpacity={0.35} strokeDasharray="4 4" />}
        {/* pasmo walencyjne */}
        <rect x={x} y={vbTop} width={COL_W} height={BAND_H} rx={4} fill={vbColor} fillOpacity={0.22} stroke={vbColor} strokeWidth={2} />
        {/* pasmo przewodnictwa */}
        <rect x={x} y={cbTop} width={COL_W} height={BAND_H} rx={4} fill={cbColor} fillOpacity={kind === 'metal' ? 0.18 : 0.12} stroke={cbColor} strokeWidth={2} />
        {kind !== 'metal' && (
          <g>
            <line x1={x + COL_W / 2} x2={x + COL_W / 2} y1={cbBottom + 3} y2={vbTop - 3} stroke={VIZ_AXIS.text} strokeWidth={1} markerStart="url(#bm-arr)" markerEnd="url(#bm-arr)" />
            <text x={x + COL_W / 2 + 6} y={(cbBottom + vbTop) / 2 + 4} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
              E<tspan baselineShift="sub" fontSize={9}>g</tspan> = {fmt(eg, 2)} eV
            </text>
          </g>
        )}
        {dots(n, x, cbTop, COL_W, 22).map((d, i) => (
          <circle key={`e${i}`} cx={d.x} cy={d.y} r={4.5} fill={cbColor} />
        ))}
        {kind !== 'metal' &&
          dots(n, x, vbTop, COL_W, 8).map((d, i) => (
            <circle key={`h${i}`} cx={d.x} cy={d.y} r={4.5} fill={VIZ_AXIS.surface} stroke={vbColor} strokeWidth={2} />
          ))}
        <text x={x + COL_W / 2} y={HGT - 8} textAnchor="middle" fontSize={13} fill={active ? VIZ_AXIS.strong : VIZ_AXIS.text} fontWeight={active ? 600 : 400}>
          {['a) metal', 'b) półprzewodnik', 'c) dielektryk'][idx]}
        </text>
        <text x={x + 6} y={cbTop + 14} fontSize={11} fill={VIZ_AXIS.text}>
          pasmo przewodnictwa
        </text>
        <text x={x + 6} y={vbTop + BAND_H - 6} fontSize={11} fill={VIZ_AXIS.text}>
          pasmo walencyjne
        </text>
      </g>
    );
  };

  return (
    <VizCard
      id="pasma"
      title="Model pasmowy: metal, półprzewodnik, dielektryk"
      source="Podręcznik, rozdz. 6, rys. 6.1, tabela 6.1"
      intro={
        <>
          O tym, czy materiał przewodzi, decyduje szerokość <b className="text-txt">przerwy zabronionej E<sub>g</sub></b>. W metalu pasma zachodzą na siebie,
          w półprzewodniku 0 eV &lt; E<sub>g</sub> &lt; 3 eV, w dielektryku E<sub>g</sub> &gt; 3 eV (granice umowne). Wybierz pierwiastek z tabeli 6.1 i zmień temperaturę —
          liczba par elektron–dziura (generacja termiczna) rośnie z T i maleje z E<sub>g</sub>.
        </>
      }
    >
      <VizControls>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <span>Pierwiastek (tabela 6.1)</span>
          <VizToggle label="Pierwiastek" value={mat} onChange={setMat} options={MATERIALS.map((x) => ({ value: x.id, label: x.name }))} />
        </div>
        <VizSlider label="Temperatura T" value={T} min={100} max={600} step={10} onChange={setT} display={`${T} K`} />
      </VizControls>

      <VizLegend
        items={[
          { name: 'pasmo przewodnictwa / elektrony swobodne', color: cbColor },
          { name: 'pasmo walencyjne / dziury', color: vbColor },
        ]}
      />

      <VizFigure caption="Skala pionowa: 30 px ≈ 1 eV. Kropki w paśmie przewodnictwa i kółka w walencyjnym — poglądowo, w skali log nᵢ.">
        <svg viewBox={`0 0 ${W} ${HGT}`} className="w-full min-w-[640px] h-auto select-none" role="img" aria-label={`Model pasmowy metalu, półprzewodnika i dielektryka; wybrany materiał ${m.name}, przerwa ${fmt(m.eg, 2)} eV`}>
          <defs>
            <marker id="bm-arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={VIZ_AXIS.text} />
            </marker>
          </defs>
          <text x={12} y={30} fontSize={13} fill={VIZ_AXIS.text} fontFamily="monospace">E ↑</text>
          {column(0, 'metal', 0, false)}
          {column(1, 'semi', semiEg, !isDielectric)}
          {column(2, 'diel', dielEg, isDielectric)}
        </svg>
      </VizFigure>

      <VizReadout head={['Pierwiastek', <>E<sub>g</sub></>, 'Klasa', <>n<sub>i</sub> przy T = {T} K</>]} rows={rows} />

      <VizNote>
        Wartości n<sub>i</sub> ze wzoru (6.1.2) {String.raw`\(n_i=\frac{2(2\pi kT)^{3/2}}{h^3}(m_e^*m_h^*)^{3/4}e^{-E_g/2kT}\)`} z uproszczeniem
        m*<sub>e</sub> = m*<sub>h</sub> = m<sub>0</sub> (tabela 6.1 nie podaje mas efektywnych), więc są orientacyjne — liczy się trend: przerwa większa
        o 0,4 eV daje przy 300 K ok. 2300× mniej nośników.
      </VizNote>
    </VizCard>
  );
}
