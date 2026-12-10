import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from '../ui';
import { fmt, pointerFrac } from './format';
import { type LoopParams, atTemperature, loopLower, loopUpper, remanence } from './physics';

/**
 * Pętla histerezy (rozdz. 9, rys. 9.1): materiał magnetycznie miękki vs twardy oraz pochylona pętla
 * klasycznej taśmy magnetofonowej. Jednostki umowne — podręcznik nie podaje wartości liczbowych.
 */

const MATERIALS: { id: string; name: string; p: LoopParams; color: string }[] = [
  { id: 'soft', name: 'Materiał miękki (łatwo przemagnesować)', p: { hc: 0.15, a: 0.1, bs: 1 }, color: VIZ_COLORS[0] },
  { id: 'hard', name: 'Materiał twardy (trudno przemagnesować)', p: { hc: 0.65, a: 0.12, bs: 0.92 }, color: VIZ_COLORS[1] },
  { id: 'tape', name: 'Taśma magnetofonowa (pętla nachylona)', p: { hc: 0.3, a: 0.6, bs: 0.85 }, color: VIZ_COLORS[2] },
];

const W = 640;
const H = 400;
const PAD = { top: 16, right: 16, bottom: 40, left: 46 };
const HM = 1.5;
const BM = 1.15;
const xH = (h: number) => PAD.left + ((h + HM) / (2 * HM)) * (W - PAD.left - PAD.right);
const yB = (b: number) => PAD.top + ((BM - b) / (2 * BM)) * (H - PAD.top - PAD.bottom);

export default function Hysteresis() {
  const [tRel, setTRel] = useState(0);
  const [hover, setHover] = useState<number | null>(0);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});

  const loops = useMemo(
    () =>
      MATERIALS.map((m) => {
        const p = atTemperature(m.p, tRel / 100);
        const up: string[] = [];
        const lo: string[] = [];
        for (let h = -HM; h <= HM + 1e-9; h += 0.01) {
          up.push(`${xH(h).toFixed(1)},${yB(loopUpper(p, h)).toFixed(1)}`);
          lo.push(`${xH(h).toFixed(1)},${yB(loopLower(p, h)).toFixed(1)}`);
        }
        return { m, p, d: `M${up.join('L')}M${lo.join('L')}` };
      }),
    [tRel],
  );

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => setHover(-HM + pointerFrac(e, W, PAD.left, W - PAD.right) * 2 * HM);
  const onKeyDown = makeChartKeyHandler(-HM, HM, hover ?? 0, setHover);

  return (
    <VizCard
      id="histereza"
      title="Pętla histerezy — materiał miękki i twardy"
      source="Podręcznik, rozdz. 9, rys. 9.1"
      intro={
        <>
          Pętla histerezy pokazuje indukcję <b className="text-txt">B</b> w funkcji natężenia pola{' '}
          <b className="text-txt">H</b>. Do zapisu cyfrowego (dwustanowego) służy pętla prostokątna: po zdjęciu pola
          zostaje pozostałość B<sub>r</sub> o jednym z dwóch znaków. Materiał <b className="text-txt">miękki</b> ma
          małe pole koercji H<sub>c</sub> (łatwo go przemagnesować), <b className="text-txt">twardy</b> — duże.
          W klasycznych taśmach pętla jest mocno nachylona do osi H, więc domeny mogą zostać w stanach pośrednich.
          Wraz ze wzrostem temperatury twardość maleje, a w temperaturze Curie materiał traci zdolność magnesowania.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Temperatura T / T_Curie" value={tRel} min={0} max={100} step={1} onChange={setTRel} display={`${tRel}%`} />
      </VizControls>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 mb-2 text-[14px] list-none p-0" aria-label="Legenda (kliknij, aby ukryć serię)">
        {MATERIALS.map((m) => (
          <li key={m.id}>
            <button type="button" aria-pressed={!hidden[m.id]} onClick={() => setHidden((h) => ({ ...h, [m.id]: !h[m.id] }))} className={`flex items-center gap-2 cursor-pointer bg-transparent border-0 p-0 text-txt ${hidden[m.id] ? 'opacity-40' : ''}`}>
              <span className="inline-block w-5 h-0 rounded" style={{ borderTop: `3px solid ${m.color}` }} />
              {m.name}
            </button>
          </li>
        ))}
      </ul>

      <VizFigure>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Pętle histerezy B(H) dla materiału miękkiego, twardego i taśmy magnetofonowej" tabIndex={0} onPointerMove={onMove} onPointerDown={onMove} onKeyDown={onKeyDown}>
          {[-1, -0.5, 0.5, 1].map((v) => (
            <g key={`gx${v}`}>
              <line x1={xH(v)} x2={xH(v)} y1={PAD.top} y2={H - PAD.bottom} stroke={VIZ_AXIS.grid} strokeWidth={0.75} />
              <line x1={PAD.left} x2={W - PAD.right} y1={yB(v)} y2={yB(v)} stroke={VIZ_AXIS.grid} strokeWidth={0.75} />
              <text x={xH(v)} y={H - PAD.bottom + 16} textAnchor="middle" fontSize={11} fontFamily="monospace" fill={VIZ_AXIS.text}>{fmt(v, 1)}</text>
              <text x={PAD.left - 6} y={yB(v) + 4} textAnchor="end" fontSize={11} fontFamily="monospace" fill={VIZ_AXIS.text}>{fmt(v, 1)}</text>
            </g>
          ))}
          <line x1={PAD.left} x2={W - PAD.right} y1={yB(0)} y2={yB(0)} stroke={VIZ_AXIS.text} strokeWidth={1.25} />
          <line x1={xH(0)} x2={xH(0)} y1={PAD.top} y2={H - PAD.bottom} stroke={VIZ_AXIS.text} strokeWidth={1.25} />
          <text x={W - PAD.right - 4} y={yB(0) - 6} textAnchor="end" fontSize={13} fontWeight={700} fill={VIZ_AXIS.strong}>H</text>
          <text x={xH(0) + 8} y={PAD.top + 12} fontSize={13} fontWeight={700} fill={VIZ_AXIS.strong}>B</text>
          <text x={(W + PAD.left) / 2} y={H - 6} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>natężenie pola H (j. umowne)</text>

          {loops.map(({ m, p, d }) =>
            hidden[m.id] ? null : (
              <g key={m.id}>
                <path d={d} fill="none" stroke={m.color} strokeWidth={2} strokeLinejoin="round" />
                {p.bs > 0.01 && (
                  <>
                    <circle cx={xH(0)} cy={yB(remanence(p))} r={4} fill={m.color} stroke={VIZ_AXIS.surface} strokeWidth={1.5} />
                    <circle cx={xH(-p.hc)} cy={yB(0)} r={4} fill={m.color} stroke={VIZ_AXIS.surface} strokeWidth={1.5} />
                  </>
                )}
              </g>
            ),
          )}
          {!hidden.hard && loops[1].p.bs > 0.01 && (
            <>
              <text x={xH(0) + 8} y={yB(remanence(loops[1].p)) - 6} fontSize={12} fill={VIZ_AXIS.strong} stroke={VIZ_AXIS.surface} strokeWidth={4} paintOrder="stroke">B_r</text>
              <text x={xH(-loops[1].p.hc)} y={yB(0) + 18} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong} stroke={VIZ_AXIS.surface} strokeWidth={4} paintOrder="stroke">−H_c</text>
            </>
          )}

          {hover !== null && (
            <g pointerEvents="none">
              <line x1={xH(hover)} x2={xH(hover)} y1={PAD.top} y2={H - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              {loops.map(({ m, p }) =>
                hidden[m.id] ? null : (
                  <g key={m.id}>
                    <circle cx={xH(hover)} cy={yB(loopUpper(p, hover))} r={3.5} fill={m.color} />
                    <circle cx={xH(hover)} cy={yB(loopLower(p, hover))} r={3.5} fill={m.color} />
                  </g>
                ),
              )}
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={['Materiał', 'H_c', 'B_r', hover !== null ? `B przy H = ${fmt(hover, 2)}: ↓ / ↑` : 'B(H)']}
        rows={loops.map(({ m, p }) => [
          <><span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ background: m.color }} />{m.name}</>,
          <span className="font-mono">{fmt(p.hc, 2)}</span>,
          <span className="font-mono">{fmt(remanence(p), 2)}</span>,
          <span className="font-mono">{hover !== null ? `${fmt(loopUpper(p, hover), 2)} / ${fmt(loopLower(p, hover), 2)}` : '—'}</span>,
        ])}
      />

      <VizNote>
        Gałąź opadająca (↓, pole malejące) to B = B<sub>s</sub>·tanh((H + H<sub>c</sub>)/a), rosnąca (↑) — B<sub>s</sub>·tanh((H − H<sub>c</sub>)/a).
        Kształt pętli i jednostki są umowne (podręcznik pokazuje pętle tylko jakościowo). Spadek H<sub>c</sub> ∝ (1 − T/T<sub>C</sub>) i
        B<sub>s</sub> ∝ √(1 − T/T<sub>C</sub>) z temperaturą to uproszczony model ilustrujący zdanie z podręcznika:
        „wraz ze wzrostem temperatury zmniejsza się stopień twardości materiału”.
      </VizNote>
    </VizCard>
  );
}
