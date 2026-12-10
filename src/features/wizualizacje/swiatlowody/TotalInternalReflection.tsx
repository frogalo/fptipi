import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider } from '../ui';
import { F, fmt } from './common';

/**
 * Całkowite wewnętrzne odbicie na granicy rdzeń–płaszcz (rozdz. 4.1, rys. 4.1).
 *  n1·sin θ1 = n2·sin θ2   (4.1.1)
 *  θc = arcsin(n2/n1)      (4.1.2)
 */

const DEG = Math.PI / 180;
const W = 640;
const H = 280;
const BX = W / 2; // punkt padania na granicy
const BY = 150; // granica ośrodków
const R = 130; // długość promieni

const FW = 640;
const FH = 150;

export default function TotalInternalReflection() {
  const [n1, setN1] = useState(1.46);
  const [n2, setN2] = useState(1.44);
  const [theta, setTheta] = useState(70);

  const valid = n1 > n2;
  const thetaC = valid ? Math.asin(n2 / n1) / DEG : NaN;
  const tir = valid && theta >= thetaC;
  const sinT2 = (n1 * Math.sin(theta * DEG)) / n2;
  const theta2 = sinT2 <= 1 ? Math.asin(sinT2) / DEG : NaN;

  const t = theta * DEG;
  // promień padający biegnie w rdzeniu (dół) do punktu (BX, BY)
  const inc = { x: BX - R * Math.sin(t), y: BY + R * Math.cos(t) };
  const refl = { x: BX + R * Math.sin(t), y: BY + R * Math.cos(t) };
  const refr = Number.isFinite(theta2) ? { x: BX + R * Math.sin(theta2 * DEG), y: BY - R * Math.cos(theta2 * DEG) } : null;
  const cAng = Number.isFinite(thetaC) ? thetaC * DEG : 0;
  const crit = { x: BX - 1.15 * R * Math.sin(cAng), y: BY + 1.15 * R * Math.cos(cAng) };

  const arc = (a0: number, a1: number, r: number) => {
    // kąt mierzony od normalnej skierowanej w dół, w stronę lewą
    const p = (a: number) => `${(BX - r * Math.sin(a)).toFixed(1)},${(BY + r * Math.cos(a)).toFixed(1)}`;
    return `M${p(a0)} A${r},${r} 0 0 1 ${p(a1)}`;
  };

  // Światłowód: promień zygzakiem, kąt do osi = 90° − θ1
  const core = { top: 45, bot: 105 };
  const axisAngle = (90 - theta) * DEG;
  const zig: string[] = [];
  let leak: { x: number; y: number } | null = null;
  {
    let x = 20;
    let y = (core.top + core.bot) / 2;
    let dir = -1;
    zig.push(`M${x},${y}`);
    const tanA = Math.tan(Math.max(axisAngle, 0.01));
    for (let i = 0; i < 60 && x < FW - 20; i++) {
      const yTarget = dir < 0 ? core.top : core.bot;
      const dx = Math.abs(y - yTarget) / tanA;
      const nx = Math.min(FW - 20, x + dx);
      const ny = nx === x + dx ? yTarget : y + dir * (nx - x) * tanA;
      zig.push(`L${nx.toFixed(1)},${ny.toFixed(1)}`);
      x = nx;
      y = ny;
      if (ny !== yTarget) break;
      if (!tir) {
        leak = { x, y };
        break;
      }
      dir = -dir;
    }
  }
  const leakEnd =
    leak && refr
      ? { x: leak.x + 60 * Math.sin(theta2 * DEG), y: leak.y - 60 * Math.cos(theta2 * DEG) * (leak.y <= core.top + 0.1 ? 1 : -1) }
      : null;

  return (
    <VizCard
      id="odbicie"
      title="Całkowite wewnętrzne odbicie i kąt graniczny"
      source="Podręcznik, rozdz. 4.1, wzory (4.1.1)–(4.1.2), rys. 4.1"
      intro={
        <>
          Promień biegnący w rdzeniu (<F>n₁</F>) pada na granicę z płaszczem (<F>n₂ &lt; n₁</F>). Z prawa załamania <F>n₁·sin θ₁ = n₂·sin θ₂</F> wynika
          kąt graniczny <F>θ<sub>c</sub> = arcsin(n₂/n₁)</F>. Tylko dla <F>θ₁ &gt; θ<sub>c</sub></F> światło zostaje całkowicie odbite i biegnie wzdłuż rdzenia.
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Wsp. załamania rdzenia n₁</>} value={n1} min={1.44} max={1.5} step={0.005} onChange={setN1} display={fmt(n1, 3)} />
        <VizSlider label={<>Wsp. załamania płaszcza n₂</>} value={n2} min={1.4} max={1.495} step={0.005} onChange={setN2} display={fmt(n2, 3)} />
        <VizSlider label={<>Kąt padania θ₁</>} value={theta} min={0} max={89} step={0.5} onChange={setTheta} display={`${fmt(theta, 1)}°`} />
      </VizControls>

      <VizLegend
        items={[
          { name: 'promień padający', color: VIZ_COLORS[0] },
          { name: 'promień odbity', color: VIZ_COLORS[1] },
          { name: 'promień załamany (ucieka do płaszcza)', color: VIZ_COLORS[2] },
        ]}
      />

      <VizFigure caption="Granica rdzeń–płaszcz (jak rys. 4.1). Przerywana linia pionowa to normalna, szara przerywana — kierunek kąta granicznego.">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px] h-auto select-none" role="img" aria-label="Promień świetlny na granicy rdzenia i płaszcza">
          <rect x={0} y={0} width={W} height={BY} fill={VIZ_AXIS.grid} fillOpacity={0.12} />
          <rect x={0} y={BY} width={W} height={H - BY} fill={VIZ_AXIS.grid} fillOpacity={0.35} />
          <line x1={0} x2={W} y1={BY} y2={BY} stroke={VIZ_AXIS.text} strokeWidth={1.5} />
          <text x={12} y={24} fontSize={13} fill={VIZ_AXIS.text}>płaszcz · n₂ = {fmt(n2, 3)}</text>
          <text x={12} y={H - 12} fontSize={13} fill={VIZ_AXIS.text}>rdzeń · n₁ = {fmt(n1, 3)}</text>
          <line x1={BX} x2={BX} y1={10} y2={H - 10} stroke={VIZ_AXIS.text} strokeDasharray="4 4" strokeWidth={1} />

          {valid && (
            <g>
              <line x1={BX} y1={BY} x2={crit.x} y2={crit.y} stroke={VIZ_AXIS.text} strokeDasharray="2 4" strokeWidth={1.5} />
              <text x={crit.x - 4} y={crit.y + 14} fontSize={12} textAnchor="end" fill={VIZ_AXIS.text} fontFamily="monospace">
                θc = {fmt(thetaC, 1)}°
              </text>
            </g>
          )}

          <path d={arc(0, t, 40)} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={1.5} />
          <text x={BX - 52 * Math.sin(t / 2)} y={BY + 52 * Math.cos(t / 2) + 4} fontSize={12} textAnchor="middle" fill={VIZ_AXIS.strong} fontFamily="monospace">
            θ₁
          </text>

          <line x1={inc.x} y1={inc.y} x2={BX} y2={BY} stroke={VIZ_COLORS[0]} strokeWidth={2.5} />
          <line x1={BX} y1={BY} x2={refl.x} y2={refl.y} stroke={VIZ_COLORS[1]} strokeWidth={tir ? 2.5 : 1.5} strokeOpacity={tir ? 1 : 0.55} />
          {refr && !tir && (
            <g>
              <line x1={BX} y1={BY} x2={refr.x} y2={refr.y} stroke={VIZ_COLORS[2]} strokeWidth={2.5} />
              <text x={refr.x + 6} y={Math.max(refr.y, 28)} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
                θ₂ = {fmt(theta2, 1)}°
              </text>
            </g>
          )}
          <text x={W - 12} y={24} fontSize={13} textAnchor="end" fill={VIZ_AXIS.strong} fontWeight={600}>
            {!valid ? 'n₂ ≥ n₁ — brak całkowitego odbicia' : tir ? 'całkowite wewnętrzne odbicie' : 'załamanie + częściowe odbicie'}
          </text>
        </svg>
      </VizFigure>

      <div className="mt-3">
        <VizFigure caption="Ten sam kąt w światłowodzie: kąt promienia względem osi rdzenia wynosi 90° − θ₁.">
          <svg viewBox={`0 0 ${FW} ${FH}`} className="w-full min-w-[640px] h-auto select-none" role="img" aria-label="Droga promienia w rdzeniu światłowodu">
            <rect x={0} y={core.top} width={FW} height={core.bot - core.top} fill={VIZ_AXIS.grid} fillOpacity={0.35} />
            <line x1={0} x2={FW} y1={core.top} y2={core.top} stroke={VIZ_AXIS.text} />
            <line x1={0} x2={FW} y1={core.bot} y2={core.bot} stroke={VIZ_AXIS.text} />
            <text x={8} y={core.top - 8} fontSize={12} fill={VIZ_AXIS.text}>płaszcz n₂</text>
            <text x={8} y={core.bot + 18} fontSize={12} fill={VIZ_AXIS.text}>płaszcz n₂</text>
            <path d={zig.join('')} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} strokeLinejoin="round" />
            {leak && leakEnd && <line x1={leak.x} y1={leak.y} x2={leakEnd.x} y2={leakEnd.y} stroke={VIZ_COLORS[2]} strokeWidth={2} />}
          </svg>
        </VizFigure>
      </div>

      <VizReadout
        head={['Wielkość', 'Wartość']}
        rows={[
          [<>Kąt graniczny θ<sub>c</sub> = arcsin(n₂/n₁)</>, <span className="font-mono">{valid ? `${fmt(thetaC, 2)}°` : '— (wymaga n₁ > n₂)'}</span>],
          [<>Kąt promienia względem osi rdzenia (90° − θ₁)</>, <span className="font-mono">{fmt(90 - theta, 1)}°</span>],
          [<>Kąt załamania θ₂</>, <span className="font-mono">{Number.isFinite(theta2) && !tir ? `${fmt(theta2, 2)}°` : 'brak (sin θ₂ > 1)'}</span>],
          ['Stan', tir ? 'propagacja w rdzeniu' : 'promień ucieka do płaszcza'],
        ]}
      />
      <VizNote>
        Dla typowych wartości z podręcznika (n₁ = 1,46, n₂ = 1,44; różnica ok. 1%) kąt graniczny to ok. 80,5° — w rdzeniu biegną więc tylko promienie
        prawie równoległe do osi (do ok. 9,5° względem osi).
      </VizNote>
    </VizCard>
  );
}
