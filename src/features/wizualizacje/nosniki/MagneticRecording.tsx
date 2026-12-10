import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from '../ui';
import { fmt, pointerFrac } from './format';
import { type Dom, bitsToMagnetization, gmrResistance, strayField, walls } from './physics';

/**
 * Zapis cyfrowy na nośniku magnetycznym (rozdz. 9.1, rys. 9.3) i odczyt głowicą GMR (rozdz. 9.2, rys. 9.6).
 * „1” = zmiana kierunku namagnesowania → ścianka N–N lub S–S → pole rozproszone obraca warstwę miękką
 * zaworu spinowego → zmienia się opór (GMR) i prąd głowicy.
 */

const FIG_9_3 = '0000001000000100010001'.split('').map(Number) as (0 | 1)[];
const N = FIG_9_3.length;

const W = 640;
const H = 340;
const X0 = 50;
const X1 = W - 12;
const CW = (X1 - X0) / N;
const cx = (c: number) => X0 + c * CW;

const Y_BITS = 18;
const Y_HEAD = 34;
const Y_TAPE = 66;
const TAPE_H = 34;
const Y_WALL = Y_TAPE + TAPE_H + 16;
const SIG_TOP = 142;
const SIG_BOT = 296;

export default function MagneticRecording() {
  const [bits, setBits] = useState<(0 | 1)[]>(FIG_9_3);
  const [dRr, setDRr] = useState(20);
  const [fly, setFly] = useState(0.6);
  const [head, setHead] = useState(6);

  const m = useMemo(() => bitsToMagnetization(bits), [bits]);
  const ws = useMemo(() => walls(m), [m]);
  const k = dRr / 100;
  const rMax = 1 + k;
  const sy = (r: number) => SIG_BOT - ((r - 1) / (rMax - 1)) * (SIG_BOT - SIG_TOP);

  const { path, detected } = useMemo(() => {
    const pts: string[] = [];
    const det: number[] = [];
    let prev = 0;
    let prevPrev = 0;
    for (let x = 0; x <= N + 1e-9; x += 0.04) {
      const h = strayField(ws, x, fly);
      pts.push(`${cx(x).toFixed(1)},${sy(gmrResistance(h, k)).toFixed(1)}`);
      // ekstremum |H| powyżej progu ½ → wykryta „1”
      if (Math.abs(prev) > 0.5 && Math.abs(prev) >= Math.abs(prevPrev) && Math.abs(prev) > Math.abs(h)) det.push(Math.round(x - 0.04));
      prevPrev = prev;
      prev = h;
    }
    return { path: `M${pts.join('L')}`, detected: det };
  }, [ws, fly, k]);

  const hHead = strayField(ws, head, fly);
  const rHead = gmrResistance(hHead, k);
  const psi = Math.asin(hHead); // kąt warstwy miękkiej od poziomu
  const thetaDeg = 90 - (psi * 180) / Math.PI;
  const okRead = bits.every((b, i) => (b === 1) === detected.includes(i));

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => setHead(pointerFrac(e, W, X0, X1) * N);
  const onHeadKey = makeChartKeyHandler(0, N, head, setHead, { step: 0.25 });
  const flip = (i: number) => setBits((bs) => bs.map((v, j) => (j === i ? ((1 - v) as 0 | 1) : v)));
  const col = (d: Dom) => (d === 1 ? VIZ_COLORS[0] : VIZ_COLORS[1]);

  return (
    <VizCard
      id="glowica-gmr"
      title="Zapis cyfrowy na nośniku magnetycznym i odczyt głowicą GMR"
      source="Podręcznik, rozdz. 9.1–9.2, rys. 9.3 i 9.6"
      intro={
        <>
          W zapisie cyfrowym <b className="text-txt">logiczna jedynka to przejście</b> do stanu o przeciwnym
          namagnesowaniu — powstaje ścianka N–N albo S–S. Głowica GMR ma warstwę <b className="text-txt">twardą</b>{' '}
          (magnetyzacja prostopadła do nośnika) i <b className="text-txt">miękką</b> (równoległa). Nad ścianką N–N pole
          obraca warstwę miękką prostopadle w jedną stronę, nad S–S — w przeciwną, więc opór zaworu spinowego maleje
          albo rośnie, a prąd głowicy zmienia się odwrotnie. Kliknij bit, żeby go zmienić; najedź na wykres, żeby
          przesunąć głowicę.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Zmiana oporu GMR ΔR/R" value={dRr} min={5} max={50} step={1} onChange={setDRr} display={`${dRr}%`} />
        <VizSlider label="Wysokość głowicy nad nośnikiem" value={fly} min={0.3} max={2} step={0.05} onChange={setFly} display={`${fmt(fly, 2)} bitu`} />
        <div className="flex flex-col gap-1 justify-end">
          <button type="button" onClick={() => setBits(FIG_9_3)} className="font-mono text-[14px] px-3 py-1.5 rounded-lg border border-line text-muted hover:text-txt cursor-pointer self-start">
            Przywróć wzór z rys. 9.3
          </button>
        </div>
      </VizControls>

      <VizLegend
        items={[
          { name: 'Domena S→N', color: VIZ_COLORS[0] },
          { name: 'Domena N←S', color: VIZ_COLORS[1] },
          { name: 'Opór głowicy R / R_min', color: VIZ_COLORS[2] },
          { name: 'Wykryta „1”', color: VIZ_COLORS[4], dashed: true },
        ]}
      />

      <VizFigure caption={okRead ? 'Każda ścianka domenowa daje osobny impuls — odczyt poprawny.' : 'Impulsy od sąsiednich ścianek zlewają się — odczyt błędny. Opuść głowicę albo rozsuń jedynki.'}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="group" aria-label="Nośnik magnetyczny z zapisanymi domenami i opór głowicy GMR wzdłuż ścieżki" onPointerMove={onMove} onPointerDown={onMove}>
          <text x={X0 - 6} y={Y_BITS + 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>bity</text>

          {/* głowica */}
          <g pointerEvents="none">
            <rect x={cx(head) - 7} y={Y_HEAD - 4} width={14} height={Y_TAPE - Y_HEAD - 2 - fly * 6} rx={2} fill={VIZ_AXIS.strong} fillOpacity={0.8} />
          </g>

          {/* bity i komórki nośnika — jeden fokusowalny przycisk na bit */}
          {bits.map((b, i) => {
            const d = m[i];
            return (
              <g
                key={`bit${i}`}
                role="button"
                tabIndex={0}
                aria-pressed={b === 1}
                aria-label={`Bit ${i + 1} = ${b} (domena ${d === 1 ? 'S do N' : 'N do S'}), zmień wartość`}
                className="cursor-pointer"
                onClick={() => flip(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    flip(i);
                  }
                }}
              >
                <rect x={cx(i)} y={Y_BITS - 12} width={CW} height={22} fill="transparent" />
                <text x={cx(i + 0.5)} y={Y_BITS + 4} textAnchor="middle" fontSize={12} fontFamily="monospace" fontWeight={b ? 700 : 400} fill={b ? VIZ_AXIS.strong : VIZ_AXIS.text}>
                  {b}
                </text>
                <rect x={cx(i)} y={Y_TAPE} width={CW} height={TAPE_H} fill={col(d)} fillOpacity={0.18} stroke={col(d)} strokeWidth={1} />
              </g>
            );
          })}
          {/* etykiety S/N na końcach obszarów o jednakowym namagnesowaniu */}
          {(() => {
            const segs: { from: number; to: number; d: Dom }[] = [];
            m.forEach((d, i) => {
              if (i === 0 || d !== m[i - 1]) segs.push({ from: i, to: i + 1, d });
              else segs[segs.length - 1].to = i + 1;
            });
            return segs.map((s, j) => (
              <g key={`s${j}`} pointerEvents="none">
                <text x={cx(s.from) + 6} y={Y_TAPE + TAPE_H / 2 + 4} fontSize={12} fontWeight={700} fill={VIZ_AXIS.strong}>{s.d === 1 ? 'S' : 'N'}</text>
                <text x={cx(s.to) - 6} y={Y_TAPE + TAPE_H / 2 + 4} textAnchor="end" fontSize={12} fontWeight={700} fill={VIZ_AXIS.strong}>{s.d === 1 ? 'N' : 'S'}</text>
                {cx(s.to) - cx(s.from) > 60 && (
                  <path
                    d={`M${cx(s.from) + 20},${Y_TAPE + TAPE_H / 2} L${cx(s.to) - 20},${Y_TAPE + TAPE_H / 2} ${s.d === 1 ? `M${cx(s.to) - 26},${Y_TAPE + TAPE_H / 2 - 5} L${cx(s.to) - 20},${Y_TAPE + TAPE_H / 2} L${cx(s.to) - 26},${Y_TAPE + TAPE_H / 2 + 5}` : `M${cx(s.from) + 26},${Y_TAPE + TAPE_H / 2 - 5} L${cx(s.from) + 20},${Y_TAPE + TAPE_H / 2} L${cx(s.from) + 26},${Y_TAPE + TAPE_H / 2 + 5}`}`}
                    fill="none"
                    stroke={col(s.d)}
                    strokeWidth={2}
                  />
                )}
              </g>
            ));
          })()}
          {ws.map((w) => (
            <text key={`w${w.x}`} x={cx(w.x)} y={Y_WALL} textAnchor="middle" fontSize={11} fontFamily="monospace" fill={VIZ_AXIS.text}>
              {w.sign === 1 ? 'N–N' : 'S–S'}
            </text>
          ))}

          {/* opór głowicy (kursor odczytu dostępny z klawiatury) */}
          <g
            role="slider"
            tabIndex={0}
            aria-label="Położenie głowicy wzdłuż ścieżki (strzałki ←/→)"
            aria-valuemin={0}
            aria-valuemax={N}
            aria-valuenow={Number(head.toFixed(1))}
            onKeyDown={onHeadKey}
          >
            <rect x={X0} y={SIG_TOP - 8} width={X1 - X0} height={SIG_BOT - SIG_TOP + 16} fill="transparent" />
            {[1, 1 + k / 2, rMax].map((r) => (
              <g key={r}>
                <line x1={X0} x2={X1} y1={sy(r)} y2={sy(r)} stroke={VIZ_AXIS.grid} strokeWidth={1} />
                <text x={X0 - 6} y={sy(r) + 4} textAnchor="end" fontSize={11} fontFamily="monospace" fill={VIZ_AXIS.text}>{fmt(r, 2)}</text>
              </g>
            ))}
            <text x={12} y={(SIG_TOP + SIG_BOT) / 2} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text} transform={`rotate(-90 12 ${(SIG_TOP + SIG_BOT) / 2})`}>R / R_min</text>
            {detected.map((i) => (
              <line key={`d${i}`} x1={cx(i)} x2={cx(i)} y1={SIG_TOP - 8} y2={SIG_BOT} stroke={VIZ_COLORS[4]} strokeWidth={1.5} strokeDasharray="3 3" />
            ))}
            <path d={path} fill="none" stroke={VIZ_COLORS[2]} strokeWidth={2} strokeLinejoin="round" />
            <line x1={cx(head)} x2={cx(head)} y1={SIG_TOP} y2={SIG_BOT} stroke={VIZ_AXIS.text} strokeDasharray="3 3" pointerEvents="none" />
            <circle cx={cx(head)} cy={sy(rHead)} r={4.5} fill={VIZ_COLORS[2]} stroke={VIZ_AXIS.surface} strokeWidth={2} pointerEvents="none" />
          </g>
          <text x={(X0 + X1) / 2} y={H - 6} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text}>położenie głowicy wzdłuż ścieżki (1 komórka = 1 bit)</text>
        </svg>
      </VizFigure>

      <div className="flex flex-col sm:flex-row gap-4 mt-3 items-stretch">
        <div className="sm:w-[220px] shrink-0">
          <VizFigure caption="Zawór spinowy pod głowicą">
            <svg viewBox="0 0 200 150" className="w-full h-auto" role="img" aria-label={`Warstwa twarda skierowana w górę, warstwa miękka pod kątem ${fmt(thetaDeg, 0)} stopni do niej`}>
              {[
                { y: 30, label: 'twarda', ang: 90 },
                { y: 75, label: 'przekładka', ang: null },
                { y: 120, label: 'miękka', ang: (psi * 180) / Math.PI },
              ].map((l) => (
                <g key={l.label}>
                  <rect x={10} y={l.y - (l.ang === null ? 8 : 16)} width={110} height={l.ang === null ? 16 : 32} rx={3} fill={VIZ_AXIS.grid} fillOpacity={l.ang === null ? 0.6 : 0.3} />
                  <text x={128} y={l.y + 4} fontSize={12} fill={VIZ_AXIS.text}>{l.label}</text>
                  {l.ang !== null && (() => {
                    const a = (l.ang * Math.PI) / 180;
                    const L = 14;
                    const x1 = 65 - L * Math.cos(a);
                    const y1 = l.y + L * Math.sin(a);
                    const x2 = 65 + L * Math.cos(a);
                    const y2 = l.y - L * Math.sin(a);
                    const hx = Math.cos(a);
                    const hy = -Math.sin(a);
                    return (
                      <path
                        d={`M${x1},${y1} L${x2},${y2} M${x2 - 6 * hx - 4 * hy},${y2 - 6 * hy + 4 * hx} L${x2},${y2} L${x2 - 6 * hx + 4 * hy},${y2 - 6 * hy - 4 * hx}`}
                        fill="none"
                        stroke={l.label === 'twarda' ? VIZ_AXIS.strong : VIZ_COLORS[2]}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                      />
                    );
                  })()}
                </g>
              ))}
            </svg>
          </VizFigure>
        </div>
        <div className="flex-1 min-w-0">
          <VizReadout
            head={['Pod głowicą', 'Wartość']}
            rows={[
              ['Pole rozproszone H (znorm.)', <span className="font-mono">{fmt(hHead, 2)}{Math.abs(hHead) > 0.5 ? (hHead > 0 ? ' · ścianka N–N' : ' · ścianka S–S') : ''}</span>],
              ['Kąt między warstwami θ', <span className="font-mono">{fmt(thetaDeg, 0)}°</span>],
              ['Opór R / R_min', <span className="font-mono">{fmt(rHead, 3)}</span>],
              ['Prąd I / I(R_min) przy stałym napięciu', <span className="font-mono">{fmt(1 / rHead, 3)}</span>],
            ]}
          />
        </div>
      </div>

      <VizNote>
        Model: pole nad ścianką ∝ h²/((x − x<sub>ś</sub>)² + h²) (h — wysokość głowicy), warstwa miękka obraca się o kąt ψ, sin ψ = H;
        opór zaworu spinowego R = R<sub>min</sub>·[1 + (ΔR/R)·(1 − cos θ)/2], gdzie θ — kąt między magnetyzacjami warstw
        (równoległe → R<sub>min</sub>, antyrównoległe → R<sub>min</sub>(1 + ΔR/R)). Znak („wzrasta albo maleje”) zależy od
        kierunku namagnesowania warstwy twardej — tu przyjęto „w górę”. Podręcznik: zmiana oporu o kilkadziesiąt procent
        już przy słabych polach, gęstość zapisu do 100 GB/cm²; ograniczeniem jest rozmiar domen porównywalny ze ściankami.
      </VizNote>
    </VizCard>
  );
}
