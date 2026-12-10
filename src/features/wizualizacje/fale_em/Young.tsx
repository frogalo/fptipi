import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider } from '../ui';
import { Dot, F, LineChart, deg, fmt, rad } from './shared';

/**
 * Interferencja w doświadczeniu Younga (podręcznik, rozdz. 3.1, rys. 3.3–3.4).
 *  maksimum (3.1.1): d·sinθ = n·λ
 *  minimum  (3.1.2): d·sinθ = (n + ½)·λ,  n = 0, 1, 2, …
 * Natężenie dwóch spójnych źródeł punktowych: I/I_max = cos²(π·d·sinθ/λ).
 */

const intensity = (dUm: number, lamNm: number, thDeg: number) => Math.cos((Math.PI * dUm * 1000 * Math.sin(rad(thDeg))) / lamNm) ** 2;

const STRIP_N = 600;

export default function Young() {
  const [lam, setLam] = useState(550); // nm
  const [dA, setDA] = useState(2); // µm
  const [dB, setDB] = useState(5); // µm
  const [hover, setHover] = useState<number | null>(10);

  const sets = [
    { id: 'a', name: `a) mniejsza odległość d = ${fmt(dA, 1)} µm`, d: dA, color: VIZ_COLORS[0] },
    { id: 'b', name: `b) większa odległość d = ${fmt(dB, 1)} µm`, d: dB, color: VIZ_COLORS[1] },
  ];

  const series = useMemo(
    () =>
      [
        { id: 'a', d: dA, color: VIZ_COLORS[0] },
        { id: 'b', d: dB, color: VIZ_COLORS[1] },
      ].map((s) => {
        const pts: [number, number][] = [];
        for (let t = -90; t <= 90.0001; t += 0.1) pts.push([t, intensity(s.d, lam, t)]);
        return { id: s.id, color: s.color, pts };
      }),
    [dA, dB, lam],
  );

  const firstMax = (d: number) => (lam / 1000 / d <= 1 ? deg(Math.asin(lam / 1000 / d)) : NaN);
  const firstMin = (d: number) => (lam / 2000 / d <= 1 ? deg(Math.asin(lam / 2000 / d)) : NaN);
  const nMax = (d: number) => Math.floor((d * 1000) / lam);

  const left = 56;
  const right = 600 - 18;
  const xs = (t: number) => left + ((t + 90) / 180) * (right - left);

  return (
    <VizCard
      id="young"
      title="Interferencja — doświadczenie Younga"
      source="Podręcznik, rozdz. 3.1, rys. 3.3–3.4, wzory (3.1.1)–(3.1.2)"
      intro={
        <>
          Fale ze szczelin S₁ i S₂ docierają do punktu A ekranu z różnicą dróg <F>d·sin θ</F>. Wzmocnienie, gdy <F>d·sin θ = n·λ</F>; wygaszenie, gdy{' '}
          <F>d·sin θ = (n + ½)·λ</F>. Porównaj dwa układy jak na rys. 3.4: <b className="text-txt">im mniejsza odległość szczelin, tym większe kąty</b> i odstępy
          kątowe między prążkami. Najedź na wykres, żeby odczytać różnicę dróg.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Długość fali λ" value={lam} min={380} max={780} step={5} onChange={setLam} display={`${lam} nm`} />
        <VizSlider label="Odległość szczelin d (układ a)" value={dA} min={0.5} max={10} step={0.1} onChange={setDA} display={`${fmt(dA, 1)} µm`} />
        <VizSlider label="Odległość szczelin d (układ b)" value={dB} min={0.5} max={10} step={0.1} onChange={setDB} display={`${fmt(dB, 1)} µm`} />
      </VizControls>

      <VizLegend items={sets.map((s) => ({ name: s.name, color: s.color }))} />

      <VizFigure caption="Pod wykresem: obraz prążków na ekranie (jasność ∝ natężeniu) w funkcji kąta θ.">
        <div style={{ minWidth: 600 }}>
          <LineChart
            ariaLabel="Natężenie światła na ekranie w funkcji kąta dla dwóch odległości między szczelinami"
            height={280}
            xDomain={[-90, 90]}
            yDomain={[0, 1]}
            xTicks={[-90, -60, -30, 0, 30, 60, 90].map((v) => ({ v, label: `${fmt(v, 0)}°` }))}
            yTicks={[0, 0.5, 1].map((v) => ({ v, label: fmt(v, 1) }))}
            xTitle="Kąt interferencji θ"
            yTitle="Natężenie I / I_max"
            series={series}
            hoverX={hover}
            hoverDots={sets.map((s) => ({ id: s.id, color: s.color, y: hover == null ? NaN : intensity(s.d, lam, hover) }))}
            onHoverX={setHover}
          />
          <svg viewBox="0 0 600 64" className="w-full h-auto block" role="img" aria-label="Obraz prążków interferencyjnych na ekranie dla obu układów">
            {sets.map((s, row) => (
              <g key={s.id}>
                <text x={left - 8} y={20 + row * 28} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
                  {s.id})
                </text>
                {Array.from({ length: STRIP_N }, (_, i) => {
                  const step = 180 / STRIP_N;
                  const t = -90 + (i + 0.5) * step;
                  return <rect key={i} x={xs(t - step / 2)} y={8 + row * 28} width={(right - left) / STRIP_N + 0.4} height={20} fill={s.color} opacity={intensity(s.d, lam, t)} />;
                })}
              </g>
            ))}
          </svg>
        </div>
      </VizFigure>

      {hover != null && (
        <VizReadout
          head={[`θ = ${fmt(hover, 1)}°`, 'Różnica dróg d·sin θ', 'I / I_max', 'Prążek']}
          rows={sets.map((s) => {
            const m = (s.d * 1000 * Math.sin(rad(hover))) / lam;
            const I = intensity(s.d, lam, hover);
            const kind = I > 0.95 ? `jasny (n = ${Math.round(Math.abs(m))})` : I < 0.05 ? `ciemny (n = ${Math.floor(Math.abs(m))})` : '—';
            return [
              <>
                <Dot color={s.color} />
                {s.id}) d = {fmt(s.d, 1)} µm
              </>,
              <span className="font-mono">{fmt(m, 2)} λ</span>,
              <span className="font-mono">{fmt(I, 2)}</span>,
              kind,
            ];
          })}
        />
      )}
      <VizReadout
        head={['Układ', '1. maksimum (n = 1)', '1. minimum (n = 0)', 'Liczba maksimów']}
        rows={sets.map((s) => [
          <>
            <Dot color={s.color} />
            {s.id}) d = {fmt(s.d, 1)} µm
          </>,
          <span className="font-mono">{Number.isFinite(firstMax(s.d)) ? `${fmt(firstMax(s.d), 1)}°` : 'brak (d < λ)'}</span>,
          <span className="font-mono">{Number.isFinite(firstMin(s.d)) ? `${fmt(firstMin(s.d), 1)}°` : 'brak'}</span>,
          <span className="font-mono">{2 * nMax(s.d) + 1}</span>,
        ])}
      />
      <VizNote>
        Założenia: dwie bardzo wąskie, spójne szczeliny oświetlone falą płaską, ekran daleko (wtedy natężenie I/I<sub>max</sub> = cos²(π·d·sin θ/λ), które
        zeruje się dokładnie w punktach (3.1.2)). Pomijamy ugięcie na samej szerokości szczeliny (obwiednię dyfrakcyjną). Liczba maksimów = 2·⌊d/λ⌋ + 1 (|sin θ| ≤ 1).
      </VizNote>
    </VizCard>
  );
}
