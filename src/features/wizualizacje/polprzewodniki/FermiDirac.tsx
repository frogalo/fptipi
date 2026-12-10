import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle, makeChartKeyHandler } from '../ui';
import { ChartFrame, K_EV, Swatch, clamp, fmt, fmtFixed, fmtSci, pathFrom, svgPointerY } from './common';

/**
 * Rozkład Fermiego–Diraca dla półprzewodnika samoistnego, typu n i typu p — podręcznik, rozdz. 6.3, rys. 6.2,
 * wzory (6.3.5)–(6.3.8). Przykład: krzem, E_g = 1,1 eV (tabela 6.1), E_v = 0.
 */

type Kind = 'i' | 'n' | 'p';

const EG = 1.1;
const E_MIN = -0.25;
const E_MAX = EG + 0.25;

const W = 640;
const HGT = 380;
const PAD = { top: 14, right: 78, bottom: 44, left: 64 };
const xPx = (f: number) => PAD.left + f * (W - PAD.left - PAD.right);
const yPx = (e: number) => HGT - PAD.bottom - ((e - E_MIN) / (E_MAX - E_MIN)) * (HGT - PAD.top - PAD.bottom);
const eFromY = (y: number) => E_MIN + ((HGT - PAD.bottom - y) / (HGT - PAD.top - PAD.bottom)) * (E_MAX - E_MIN);

/** (6.3.5) */
export const fermiN = (e: number, ef: number, T: number) => 1 / (1 + Math.exp((e - ef) / (K_EV * T)));

export default function FermiDirac() {
  const [kind, setKind] = useState<Kind>('n');
  const [T, setT] = useState(300);
  const [dE, setDE] = useState(0.2);
  const [hoverE, setHoverE] = useState<number | null>(0.95);

  const ef = kind === 'i' ? EG / 2 : kind === 'n' ? EG - dE : dE;
  const kT = K_EV * T;

  const paths = useMemo(() => {
    const fn: [number, number][] = [];
    const fp: [number, number][] = [];
    const bn: [number, number][] = [];
    const bp: [number, number][] = [];
    for (let e = E_MIN; e <= E_MAX + 1e-9; e += 0.0025) {
      const f = fermiN(e, ef, T);
      fn.push([xPx(f), yPx(e)]);
      fp.push([xPx(1 - f), yPx(e)]);
      const b1 = Math.exp((ef - e) / kT); // (6.3.7), E > E_F
      const b2 = Math.exp((e - ef) / kT); // (6.3.8), E < E_F
      bn.push(e > ef && b1 <= 1 ? [xPx(b1), yPx(e)] : [NaN, NaN]);
      bp.push(e < ef && b2 <= 1 ? [xPx(b2), yPx(e)] : [NaN, NaN]);
    }
    return { fn: pathFrom(fn), fp: pathFrom(fp), bn: pathFrom(bn), bp: pathFrom(bp) };
  }, [ef, T, kT]);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => setHoverE(clamp(eFromY(svgPointerY(e, HGT)), E_MIN, E_MAX));
  const onKeyDown = makeChartKeyHandler(E_MIN, E_MAX, hoverE ?? ef, setHoverE, { vertical: true });

  const fnEc = fermiN(EG, ef, T);
  const fpEv = 1 - fermiN(0, ef, T);
  const boltzOkN = Math.abs(ef - EG) >= 2 * kT;
  const boltzOkP = Math.abs(0 - ef) >= 2 * kT;

  const hv = hoverE !== null ? { f: fermiN(hoverE, ef, T), b: hoverE > ef ? Math.exp((ef - hoverE) / kT) : Math.exp((hoverE - ef) / kT) } : null;

  const yTicks = [-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1, 1.2].map((v) => ({ px: yPx(v), label: fmt(v, 1) }));
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((v) => ({ px: xPx(v), label: fmt(v, 2) }));

  const bandLine = (e: number, sub: string, color: string, dashed?: boolean) => (
    <g>
      <line x1={PAD.left} x2={W - PAD.right} y1={yPx(e)} y2={yPx(e)} stroke={color} strokeWidth={1.5} strokeDasharray={dashed ? '6 4' : undefined} />
      <text x={W - PAD.right + 6} y={yPx(e) + 4} fontSize={13} fill={color} fontFamily="monospace">
        E<tspan baselineShift="sub" fontSize={10}>{sub}</tspan>
      </text>
    </g>
  );

  return (
    <VizCard
      id="fermi"
      title="Rozkład Fermiego–Diraca i poziom Fermiego"
      source="Podręcznik, rozdz. 6.3, rys. 6.2, wzory (6.3.5)–(6.3.8)"
      intro={
        <>
          Funkcja {String.raw`\(f_n(E)=\frac{1}{1+e^{(E-E_F)/kT}}\)`} to prawdopodobieństwo zajęcia poziomu E przez elektron, a {String.raw`\(f_p=1-f_n\)`} — przez dziurę.
          Na poziomie Fermiego f<sub>n</sub> = 0,5. W półprzewodniku samoistnym E<sub>F</sub> leży pośrodku przerwy, w typie n bliżej E<sub>c</sub>, w typie p bliżej E<sub>v</sub>.
          Najedź na wykres, by odczytać f<sub>n</sub> i f<sub>p</sub> dla wybranej energii.
        </>
      }
    >
      <VizControls>
        <div className="flex flex-col gap-1">
          <span>Typ półprzewodnika</span>
          <VizToggle
            label="Typ półprzewodnika"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'i', label: 'samoistny' },
              { value: 'n', label: 'typ n' },
              { value: 'p', label: 'typ p' },
            ]}
          />
        </div>
        <VizSlider label="Temperatura T" value={T} min={50} max={600} step={10} onChange={setT} display={`${T} K (kT = ${fmtFixed(kT * 1000, 1)} meV)`} />
        {kind !== 'i' && (
          <VizSlider
            label={kind === 'n' ? <>E<sub>c</sub> − E<sub>F</sub></> : <>E<sub>F</sub> − E<sub>v</sub></>}
            value={dE}
            min={0.02}
            max={0.5}
            step={0.01}
            onChange={setDE}
            display={`${fmtFixed(dE, 2)} eV`}
          />
        )}
      </VizControls>

      <VizLegend
        items={[
          { name: <>f<sub>n</sub>(E) — elektrony (6.3.5)</>, color: VIZ_COLORS[0] },
          { name: <>f<sub>p</sub>(E) = 1 − f<sub>n</sub> — dziury (6.3.6)</>, color: VIZ_COLORS[1] },
          { name: 'przybliżenie Boltzmanna (6.3.7), (6.3.8)', color: VIZ_AXIS.text, dashed: true },
        ]}
      />

      <VizFigure caption={<>Krzem: E<sub>v</sub> = 0, E<sub>c</sub> = 1,1 eV. Szare pasy — pasmo przewodnictwa (u góry) i walencyjne (u dołu).</>}>
        <svg
          viewBox={`0 0 ${W} ${HGT}`}
          className="w-full min-w-[640px] h-auto select-none touch-pan-y"
          role="img"
          aria-label="Wykres funkcji Fermiego–Diraca: energia w pionie, prawdopodobieństwo obsadzenia w poziomie"
          tabIndex={0}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onKeyDown={onKeyDown}
          onFocus={() => setHoverE((e) => e ?? ef)}
        >
          <rect x={PAD.left} y={PAD.top} width={W - PAD.left - PAD.right} height={yPx(EG) - PAD.top} fill={VIZ_AXIS.grid} fillOpacity={0.35} />
          <rect x={PAD.left} y={yPx(0)} width={W - PAD.left - PAD.right} height={HGT - PAD.bottom - yPx(0)} fill={VIZ_AXIS.grid} fillOpacity={0.35} />
          <ChartFrame W={W} H={HGT} pad={PAD} xTicks={xTicks} yTicks={yTicks} xLabel="prawdopodobieństwo obsadzenia f" yLabel="Energia E [eV]" />
          <line x1={xPx(0.5)} x2={xPx(0.5)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="2 4" />
          {bandLine(EG, 'c', VIZ_AXIS.strong)}
          {bandLine(0, 'v', VIZ_AXIS.strong)}
          {bandLine(ef, 'F', VIZ_COLORS[2], true)}

          <path d={paths.bn} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} strokeDasharray="5 4" opacity={0.85} />
          <path d={paths.bp} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={2} strokeDasharray="5 4" opacity={0.85} />
          <path d={paths.fn} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} />
          <path d={paths.fp} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={2} />

          {hoverE !== null && hv && (
            <g pointerEvents="none">
              <line x1={PAD.left} x2={W - PAD.right} y1={yPx(hoverE)} y2={yPx(hoverE)} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              <circle cx={xPx(hv.f)} cy={yPx(hoverE)} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
              <circle cx={xPx(1 - hv.f)} cy={yPx(hoverE)} r={4.5} fill={VIZ_COLORS[1]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={['Wielkość', 'Wartość', 'Komentarz']}
        rows={[
          ...(hoverE !== null && hv
            ? [
                [<><Swatch color={VIZ_COLORS[0]} />f<sub>n</sub>(E = {fmtFixed(hoverE, 3)} eV)</>, <span className="font-mono">{fmtSci(hv.f, 2)}</span>, <>f<sub>p</sub> = {fmtSci(1 - hv.f, 2)}</>],
                [
                  <><Swatch color={VIZ_AXIS.text} dashed />Boltzmann w tym punkcie</>,
                  <span className="font-mono">{hv.b <= 1 ? fmtSci(hv.b, 2) : '> 1 (nie stosuje się)'}</span>,
                  Math.abs(hoverE - ef) >= 2 * kT ? <>|E − E<sub>F</sub>| ≥ 2kT — przybliżenie dobre</> : <>|E − E<sub>F</sub>| &lt; 2kT — przybliżenie złe</>,
                ],
              ]
            : []),
          [
            <>f<sub>n</sub>(E<sub>c</sub>), bo n = N<sub>c</sub>·f<sub>n</sub>(E<sub>c</sub>) (6.3.3)</>,
            <span className="font-mono">{fmtSci(fnEc, 2)}</span>,
            boltzOkN ? <>|E<sub>F</sub> − E<sub>c</sub>| ≥ 2kT — wolno użyć (6.3.9)</> : <>|E<sub>F</sub> − E<sub>c</sub>| &lt; 2kT — potrzebny pełny rozkład F–D</>,
          ],
          [
            <>f<sub>p</sub>(E<sub>v</sub>), bo p = N<sub>v</sub>·f<sub>p</sub>(E<sub>v</sub>) (6.3.4)</>,
            <span className="font-mono">{fmtSci(fpEv, 2)}</span>,
            boltzOkP ? <>|E<sub>v</sub> − E<sub>F</sub>| ≥ 2kT — wolno użyć (6.3.10)</> : <>|E<sub>v</sub> − E<sub>F</sub>| &lt; 2kT — potrzebny pełny rozkład F–D</>,
          ],
        ]}
      />

      <VizNote>
        Warunek stosowalności rozkładu Boltzmanna wg podręcznika: |E<sub>F</sub> − E<sub>c</sub>| ≥ 2kT dla typu n oraz |E<sub>v</sub> − E<sub>F</sub>| ≥ 2kT dla typu p.
        Przesuń E<sub>F</sub> bardzo blisko pasma (silne domieszkowanie), a linia przerywana rozejdzie się z ciągłą. Odległość E<sub>F</sub> od pasma jest tu suwakiem;
        w rzeczywistości wynika z koncentracji domieszek i temperatury.
      </VizNote>
    </VizCard>
  );
}
