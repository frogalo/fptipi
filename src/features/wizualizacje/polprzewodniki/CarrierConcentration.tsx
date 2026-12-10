import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from '../ui';
import { ChartFrame, H_J, K_EV, K_J, M0, Swatch, clamp, fmt, fmtFixed, fmtSci, pathFrom, pow10Label, svgPointerX } from './common';

/**
 * Koncentracja elektronów w krzemie typu n w funkcji temperatury — podręcznik, rozdz. 6.3, rys. 6.3 (oraz rys. 6.4).
 * n_i: wzór (6.1.2); n, p: wzory (6.3.9)–(6.3.10); E_F z warunku neutralności n = p + N_D⁺.
 * Założenia (brak w podręczniku): m*e = 1,08 m0, m*h = 0,56 m0, poziom donorowy fosforu E_c − E_d = 0,045 eV, E_g = 1,1 eV = const.
 */

const EG = 1.1;
const ED = 0.045;
const ME = 1.08 * M0;
const MH = 0.56 * M0;

const Nc = (T: number) => 2 * ((2 * Math.PI * ME * K_J * T) / (H_J * H_J)) ** 1.5;
const Nv = (T: number) => 2 * ((2 * Math.PI * MH * K_J * T) / (H_J * H_J)) ** 1.5;
/** Wzór (6.1.2) [m⁻³]. */
export const niSi = (T: number) => ((2 * (2 * Math.PI * K_J * T) ** 1.5) / H_J ** 3) * (ME * MH) ** 0.75 * Math.exp(-EG / (2 * K_EV * T));

/** Rozwiązanie równania neutralności (E_v = 0, E_c = E_g). */
export function solveN(T: number, ND: number) {
  const kT = K_EV * T;
  let lo = -0.5;
  let hi = EG + 0.5;
  for (let i = 0; i < 90; i++) {
    const ef = (lo + hi) / 2;
    const n = Nc(T) * Math.exp((ef - EG) / kT);
    const p = Nv(T) * Math.exp(-ef / kT);
    const ndPlus = ND / (1 + 2 * Math.exp((ef - (EG - ED)) / kT));
    if (n - p - ndPlus > 0) hi = ef;
    else lo = ef;
  }
  const ef = (lo + hi) / 2;
  const n = Nc(T) * Math.exp((ef - EG) / kT);
  const ndPlus = ND / (1 + 2 * Math.exp((ef - (EG - ED)) / kT));
  return { ef, n, ni: niSi(T), ion: ndPlus / ND };
}

const T_MIN = 20;
const T_MAX = 800;
const Y_MIN = 14;
const Y_MAX = 24;

const W = 640;
const HGT = 360;
const PAD = { top: 16, right: 16, bottom: 44, left: 56 };
const xPx = (T: number) => PAD.left + ((T - T_MIN) / (T_MAX - T_MIN)) * (W - PAD.left - PAD.right);
const yPx = (lg: number) => HGT - PAD.bottom - ((lg - Y_MIN) / (Y_MAX - Y_MIN)) * (HGT - PAD.top - PAD.bottom);
const yClamp = (v: number) => yPx(clamp(Math.log10(Math.max(v, 1e-300)), Y_MIN - 0.3, Y_MAX + 0.3));

export default function CarrierConcentration() {
  const [lgNd, setLgNd] = useState(21);
  const [hoverT, setHoverT] = useState<number | null>(300);
  const ND = 10 ** lgNd;

  const data = useMemo(() => {
    const pts: { T: number; n: number; ni: number; ion: number }[] = [];
    for (let T = T_MIN; T <= T_MAX; T += 4) {
      const r = solveN(T, ND);
      pts.push({ T, n: r.n, ni: r.ni, ion: r.ion });
    }
    const t1 = pts.find((p) => p.n >= 0.9 * ND)?.T ?? T_MAX;
    const t2 = pts.find((p) => p.T > t1 && p.n >= 1.1 * ND)?.T ?? T_MAX;
    const visible = (v: number) => Math.log10(v) >= Y_MIN - 0.3;
    return {
      t1,
      t2,
      nPath: pathFrom(pts.map((p) => (visible(p.n) ? [xPx(p.T), yClamp(p.n)] : [NaN, NaN]))),
      niPath: pathFrom(pts.map((p) => (visible(p.ni) ? [xPx(p.T), yClamp(p.ni)] : [NaN, NaN]))),
    };
  }, [ND]);

  const hv = hoverT !== null ? solveN(hoverT, ND) : null;
  const ref = solveBoundary(21);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const x = svgPointerX(e, W);
    const T = T_MIN + ((x - PAD.left) / (W - PAD.left - PAD.right)) * (T_MAX - T_MIN);
    setHoverT(Math.round(clamp(T, T_MIN, T_MAX)));
  };
  const onKeyDown = makeChartKeyHandler(T_MIN, T_MAX, hoverT ?? 300, setHoverT, { step: 10, round: Math.round });

  const xTicks = [100, 200, 300, 400, 500, 600, 700, 800].map((t) => ({ px: xPx(t), label: String(t) }));
  const yTicks = [14, 16, 18, 20, 22, 24].map((v) => ({ px: yPx(v), label: pow10Label(v) }));

  const zone = (a: number, b: number, label: string, idx: number) => (
    <g>
      <rect x={xPx(a)} y={PAD.top} width={Math.max(0, xPx(b) - xPx(a))} height={HGT - PAD.top - PAD.bottom} fill={VIZ_AXIS.grid} fillOpacity={idx % 2 ? 0.3 : 0.12} />
      {xPx(b) - xPx(a) > 40 && (
        <text x={(xPx(a) + xPx(b)) / 2} y={PAD.top + 16} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>
          {label}
        </text>
      )}
    </g>
  );

  return (
    <VizCard
      id="koncentracja"
      title="Koncentracja nośników w funkcji temperatury"
      source="Podręcznik, rozdz. 6.3–6.4, rys. 6.3 i 6.4, wzory (6.1.2), (6.3.9)"
      intro={
        <>
          Krzem typu n: najpierw (1) <b className="text-txt">jonizują się domieszki</b> i n szybko rośnie, potem (2) wszystkie donory są zjonizowane i
          n ≈ N<sub>D</sub> = const, a w wysokiej temperaturze (3) dominuje <b className="text-txt">generacja samoistna</b> par elektron–dziura i n dąży do n<sub>i</sub>.
          Granice zakresów zależą od koncentracji domieszki — przesuń suwak.
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Koncentracja donorów N<sub>D</sub></>} value={lgNd} min={19} max={23} step={0.1} onChange={setLgNd} display={`${fmtSci(ND, 1)} m⁻³`} />
      </VizControls>

      <VizLegend
        items={[
          { name: 'n — elektrony w Si typu n', color: VIZ_COLORS[0] },
          { name: <>n<sub>i</sub> — koncentracja samoistna (6.1.2)</>, color: VIZ_COLORS[1] },
          { name: <>N<sub>D</sub></>, color: VIZ_AXIS.text, dashed: true },
        ]}
      />

      <VizFigure caption={<>Zakresy (rys. 6.4): 1 — jonizacja domieszek, 2 — nasycenie (n ≈ N<sub>D</sub>), 3 — generacja samoistna. Granice: n = 0,9·N<sub>D</sub> i n = 1,1·N<sub>D</sub>.</>}>
        <svg
          viewBox={`0 0 ${W} ${HGT}`}
          className="w-full min-w-[640px] h-auto select-none touch-pan-y"
          role="img"
          aria-label="Wykres koncentracji elektronów i koncentracji samoistnej w krzemie w funkcji temperatury, skala logarytmiczna"
          tabIndex={0}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onKeyDown={onKeyDown}
          onFocus={() => setHoverT((t) => t ?? 300)}
        >
          {zone(T_MIN, data.t1, '1', 0)}
          {zone(data.t1, data.t2, '2', 1)}
          {zone(data.t2, T_MAX, '3', 0)}
          <ChartFrame W={W} H={HGT} pad={PAD} xTicks={xTicks} yTicks={yTicks} xLabel="Temperatura T [K]" yLabel="Koncentracja [m⁻³]" />
          <line x1={PAD.left} x2={W - PAD.right} y1={yPx(lgNd)} y2={yPx(lgNd)} stroke={VIZ_AXIS.text} strokeDasharray="6 4" />
          <path d={data.niPath} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={2} />
          <path d={data.nPath} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} />
          {hoverT !== null && hv && (
            <g pointerEvents="none">
              <line x1={xPx(hoverT)} x2={xPx(hoverT)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              {Math.log10(hv.n) >= Y_MIN && <circle cx={xPx(hoverT)} cy={yClamp(hv.n)} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} />}
              {Math.log10(hv.ni) >= Y_MIN && <circle cx={xPx(hoverT)} cy={yClamp(hv.ni)} r={4.5} fill={VIZ_COLORS[1]} stroke={VIZ_AXIS.surface} strokeWidth={2} />}
            </g>
          )}
        </svg>
      </VizFigure>

      {hoverT !== null && hv && (
        <VizReadout
          head={[`T = ${hoverT} K`, 'Wartość']}
          rows={[
            [<><Swatch color={VIZ_COLORS[0]} />n</>, <span className="font-mono">{fmtSci(hv.n, 2)} m⁻³ ({fmt((hv.n / ND) * 100, 1)}% N<sub>D</sub>)</span>],
            [<><Swatch color={VIZ_COLORS[1]} />n<sub>i</sub></>, <span className="font-mono">{fmtSci(hv.ni, 2)} m⁻³</span>],
            [<>Zjonizowane donory N<sub>D</sub>⁺/N<sub>D</sub></>, <span className="font-mono">{fmt(hv.ion * 100, 1)}%</span>],
            [<>E<sub>c</sub> − E<sub>F</sub></>, <span className="font-mono">{fmtFixed(EG - hv.ef, 3)} eV</span>],
            ['Zakres', hoverT < data.t1 ? '1 — jonizacja domieszek' : hoverT < data.t2 ? '2 — wszystkie domieszki zjonizowane' : '3 — generacja samoistna'],
          ]}
        />
      )}

      <VizNote>
        Podręcznik (rys. 6.3, N<sub>D</sub> ≈ 10²¹ m⁻³) podaje granice ok. 150 K i 450 K; ten model daje dla 10²¹ m⁻³ ok. {ref.t1} K i {ref.t2} K (rysunek w podręczniku jest szkicem). Założenia modelu: m*<sub>e</sub> = 1,08 m<sub>0</sub>, m*<sub>h</sub> = 0,56 m<sub>0</sub>,
        poziom donorowy fosforu 0,045 eV pod E<sub>c</sub>, E<sub>g</sub> niezależna od T. Konduktywność σ = |e|(nμ<sub>e</sub> + pμ<sub>h</sub>) (6.4.1) ma te same trzy
        zakresy (rys. 6.4).
      </VizNote>
    </VizCard>
  );
}

const boundaryCache = new Map<number, { t1: number; t2: number }>();
function solveBoundary(lgNd: number) {
  const hit = boundaryCache.get(lgNd);
  if (hit) return hit;
  const ND = 10 ** lgNd;
  let t1 = T_MAX;
  let t2 = T_MAX;
  for (let T = T_MIN; T <= T_MAX; T += 1) {
    const n = solveN(T, ND).n;
    if (t1 === T_MAX && n >= 0.9 * ND) t1 = T;
    if (t1 !== T_MAX && n >= 1.1 * ND) {
      t2 = T;
      break;
    }
  }
  const r = { t1, t2 };
  boundaryCache.set(lgNd, r);
  return r;
}
