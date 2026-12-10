import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { C, F, LineChart, Ray, deg, fmt, rad } from './shared';

/**
 * Odbicie i załamanie na granicy ośrodków (podręcznik, rozdz. 3.1, rys. 3.1–3.2).
 *  prawo załamania (3.1.3): n1·sinθ1 = n2·sinθ2
 *  kąt krytyczny (3.1.4):   θC = arcsin(n2/n1)  (tylko dla n1 > n2)
 */

type Preset = 'air-glass' | 'glass-air' | 'core-clad';
const PRESETS: Record<Preset, { n1: number; n2: number; label: string }> = {
  'air-glass': { n1: 1, n2: 1.5, label: 'powietrze → szkło' },
  'glass-air': { n1: 1.5, n2: 1, label: 'szkło → powietrze' },
  'core-clad': { n1: 1.48, n2: 1.46, label: 'rdzeń → płaszcz' },
};

const W = 600;
const HGT = 300;
const O: [number, number] = [300, 150];
const L = 128;

function arcPath(r: number, a0: number, a1: number, sweep: 0 | 1) {
  // kąty mierzone od osi +x ekranu (y w dół)
  const p0 = [O[0] + r * Math.cos(a0), O[1] + r * Math.sin(a0)];
  const p1 = [O[0] + r * Math.cos(a1), O[1] + r * Math.sin(a1)];
  return `M${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${r},${r} 0 0 ${sweep} ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
}

export default function Refraction() {
  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1);
  const [th1, setTh1] = useState(35);

  const s = (n1 * Math.sin(rad(th1))) / n2;
  const tir = s > 1;
  const th2 = tir ? NaN : deg(Math.asin(s));
  const thC = n1 > n2 ? deg(Math.asin(n2 / n1)) : null;
  const preset = (Object.keys(PRESETS) as Preset[]).find((k) => PRESETS[k].n1 === n1 && PRESETS[k].n2 === n2) ?? ('' as Preset);

  const curve = useMemo(() => {
    const pts: [number, number][] = [];
    for (let a = 0; a <= 90.001; a += 0.25) {
      const v = (n1 * Math.sin(rad(a))) / n2;
      pts.push([a, v > 1 ? NaN : deg(Math.asin(v))]);
    }
    return pts;
  }, [n1, n2]);

  const t1 = rad(th1);
  const inc: [number, number] = [O[0] - L * Math.sin(t1), O[1] - L * Math.cos(t1)];
  const refl: [number, number] = [O[0] + L * Math.sin(t1), O[1] - L * Math.cos(t1)];
  const refr: [number, number] | null = tir ? null : [O[0] + L * Math.sin(rad(th2)), O[1] + L * Math.cos(rad(th2))];
  const shade = (n: number) => Math.min(0.55, Math.max(0.05, (n - 1) * 0.6));

  const up = -Math.PI / 2;
  const down = Math.PI / 2;

  return (
    <VizCard
      id="snell"
      title="Odbicie, załamanie i kąt krytyczny"
      source="Podręcznik, rozdz. 3.1, rys. 3.1–3.2, wzory (3.1.3)–(3.1.4)"
      intro={
        <>
          Na granicy ośrodków część fali się <b className="text-txt">odbija</b> (zostaje w ośrodku 1, kąt odbicia = kąt padania), a część
          <b className="text-txt"> załamuje</b> zgodnie z <F>n₁·sin θ₁ = n₂·sin θ₂</F>. Przy przejściu do ośrodka rzadszego (n₁ &gt; n₂) powyżej kąta krytycznego{' '}
          <F>θ<sub>C</sub> = arcsin(n₂/n₁)</F> zachodzi <b className="text-txt">całkowite wewnętrzne odbicie</b>. Możesz też kliknąć lub przeciągnąć po wykresie θ₂(θ₁).
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Współczynnik n₁ (ośrodek padania)</>} value={n1} min={1} max={2.5} step={0.01} onChange={setN1} display={fmt(n1, 2)} />
        <VizSlider label={<>Współczynnik n₂</>} value={n2} min={1} max={2.5} step={0.01} onChange={setN2} display={fmt(n2, 2)} />
        <VizSlider label={<>Kąt padania θ₁</>} value={th1} min={0} max={89} step={0.5} onChange={setTh1} display={`${fmt(th1, 1)}°`} />
      </VizControls>
      <div className="mb-3">
        <VizToggle
          label="Przykładowe pary ośrodków"
          value={preset}
          options={(Object.keys(PRESETS) as Preset[]).map((k) => ({ value: k, label: PRESETS[k].label }))}
          onChange={(k) => {
            setN1(PRESETS[k].n1);
            setN2(PRESETS[k].n2);
          }}
        />
      </div>

      <VizLegend
        items={[
          { name: 'promień padający', color: VIZ_COLORS[0] },
          { name: 'promień odbity', color: VIZ_COLORS[1], dashed: !tir },
          { name: 'promień załamany', color: VIZ_COLORS[2] },
          ...(thC !== null ? [{ name: 'kierunek padania pod kątem krytycznym θ_C', color: VIZ_COLORS[3], dashed: true }] : []),
        ]}
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <VizFigure caption={tir ? 'Całkowite wewnętrzne odbicie — fala nie przechodzi do ośrodka 2.' : 'Częstotliwość bez zmian, długość fali zmienia się w stosunku λ₂/λ₁ = n₁/n₂.'}>
          <svg viewBox={`0 0 ${W} ${HGT}`} className="w-full h-auto select-none" style={{ minWidth: W }} role="img" aria-label="Schemat odbicia i załamania promienia na granicy dwóch ośrodków">
            <rect x={0} y={0} width={W} height={O[1]} fill={VIZ_AXIS.strong} opacity={shade(n1) * 0.35} />
            <rect x={0} y={O[1]} width={W} height={HGT - O[1]} fill={VIZ_AXIS.strong} opacity={shade(n2) * 0.35} />
            <line x1={0} x2={W} y1={O[1]} y2={O[1]} stroke={VIZ_AXIS.text} strokeWidth={1.5} />
            <line x1={O[0]} x2={O[0]} y1={8} y2={HGT - 8} stroke={VIZ_AXIS.text} strokeDasharray="4 4" />
            <text x={12} y={24} fontSize={14} fill={VIZ_AXIS.strong} fontFamily="monospace">ośrodek 1 · n₁ = {fmt(n1, 2)}</text>
            <text x={12} y={HGT - 14} fontSize={14} fill={VIZ_AXIS.strong} fontFamily="monospace">ośrodek 2 · n₂ = {fmt(n2, 2)}</text>
            <text x={O[0] + 6} y={18} fontSize={12} fill={VIZ_AXIS.text}>normalna</text>

            {thC !== null && (
              <line
                x1={O[0] - L * Math.sin(rad(thC))}
                y1={O[1] - L * Math.cos(rad(thC))}
                x2={O[0]}
                y2={O[1]}
                stroke={VIZ_COLORS[3]}
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            )}

            <Ray from={inc} to={O} color={VIZ_COLORS[0]} />
            <Ray from={O} to={refl} color={VIZ_COLORS[1]} dashed={!tir} opacity={tir ? 1 : 0.85} />
            {refr && <Ray from={O} to={refr} color={VIZ_COLORS[2]} />}

            {th1 > 0.5 && (
              <>
                <path d={arcPath(42, up, up - t1, 0)} fill="none" stroke={VIZ_AXIS.strong} />
                <text x={O[0] - 54 * Math.sin(t1 / 2) - 6} y={O[1] - 54 * Math.cos(t1 / 2) + 4} fontSize={13} fill={VIZ_AXIS.strong} textAnchor="middle">θ₁</text>
                <path d={arcPath(34, up, up + t1, 1)} fill="none" stroke={VIZ_AXIS.text} />
                <text x={O[0] + 48 * Math.sin(t1 / 2) + 6} y={O[1] - 48 * Math.cos(t1 / 2) + 4} fontSize={13} fill={VIZ_AXIS.text} textAnchor="middle">θ₁</text>
              </>
            )}
            {refr && th2 > 0.5 && (
              <>
                <path d={arcPath(42, down, down - rad(th2), 0)} fill="none" stroke={VIZ_AXIS.strong} />
                <text x={O[0] + 56 * Math.sin(rad(th2) / 2) + 4} y={O[1] + 56 * Math.cos(rad(th2) / 2) + 4} fontSize={13} fill={VIZ_AXIS.strong} textAnchor="middle">θ₂</text>
              </>
            )}
          </svg>
        </VizFigure>

        <VizFigure caption="Kąt załamania θ₂ w funkcji kąta padania θ₁ (linia przerywana szara: θ₂ = θ₁, czyli n₁ = n₂).">
          <LineChart
            ariaLabel="Wykres kąta załamania w funkcji kąta padania"
            height={300}
            minWidth={300}
            xDomain={[0, 90]}
            yDomain={[0, 90]}
            xTicks={[0, 15, 30, 45, 60, 75, 90].map((v) => ({ v, label: `${v}°` }))}
            yTicks={[0, 30, 60, 90].map((v) => ({ v, label: `${v}°` }))}
            xTitle="Kąt padania θ₁"
            yTitle="Kąt załamania θ₂"
            series={[{ id: 'th2', color: VIZ_COLORS[2], pts: curve }]}
            hoverX={th1}
            hoverDots={[{ id: 'th2', color: VIZ_COLORS[2], y: th2 }]}
            onPickX={(v) => setTh1(Math.min(89, Math.round(v * 2) / 2))}
            overlay={(sc) => (
              <>
                <line x1={sc.x(0)} y1={sc.y(0)} x2={sc.x(90)} y2={sc.y(90)} stroke={VIZ_AXIS.text} strokeDasharray="3 5" />
                {thC !== null && (
                  <>
                    <line x1={sc.x(thC)} x2={sc.x(thC)} y1={sc.top} y2={sc.bottom} stroke={VIZ_COLORS[3]} strokeWidth={2} strokeDasharray="4 4" />
                    <text x={sc.x(thC) + 6} y={sc.top + 16} fontSize={12} fill={VIZ_AXIS.strong}>θ_C = {fmt(thC, 1)}°</text>
                  </>
                )}
              </>
            )}
          />
        </VizFigure>
      </div>

      <VizReadout
        head={['Wielkość', 'Wzór', 'Wartość']}
        rows={[
          ['kąt odbicia', 'równy kątowi padania', <span className="font-mono">{fmt(th1, 1)}°</span>],
          ['kąt załamania θ₂', <F>θ₂ = arcsin(n₁·sin θ₁ / n₂)</F>, <b className="font-mono">{tir ? 'brak — całkowite wewnętrzne odbicie' : `${fmt(th2, 2)}°`}</b>],
          [
            'kąt krytyczny θ_C',
            <F>θ<sub>C</sub> = arcsin(n₂/n₁) (3.1.4)</F>,
            <span className="font-mono">{thC !== null ? `${fmt(thC, 2)}°` : 'nie istnieje (n₁ ≤ n₂)'}</span>,
          ],
          ['prędkości v₁ / v₂', <F>v = c/n</F>, <span className="font-mono">{fmt(C / n1 / 1e8, 3)} / {fmt(C / n2 / 1e8, 3)} ·10⁸ m/s</span>],
          ['długość fali λ₂/λ₁', <F>λ₂/λ₁ = n₁/n₂</F>, <span className="font-mono">{fmt(n1 / n2, 3)}</span>],
        ]}
      />
      <VizNote>
        Podręcznik opisuje tylko kierunki promieni — nie podaje, jaka część mocy się odbija (współczynników Fresnela), dlatego grubość promieni nie
        odzwierciedla mocy. Kąty mierzone od normalnej do granicy ośrodków.
      </VizNote>
    </VizCard>
  );
}
