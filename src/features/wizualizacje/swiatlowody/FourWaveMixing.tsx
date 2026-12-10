import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { C_LIGHT, F, type Frame, fmt, scale, usePointerX } from './common';

/**
 * Siatka DWDM i mieszanie czterofalowe FWM (rozdz. 5.4, wzory 5.4.1, 5.4.3–5.4.4, rys. 5.7–5.8).
 *  f_ijk = f_i + f_j − f_k,  i, j ≠ k     (5.4.3)
 *  L = N²(N − 1)/2                         (5.4.4)
 * Siatka od 193,1 THz co 200 / 100 / 50 / 25 GHz (rys. 5.7).
 */

const F0 = 193.1; // THz
/** Optymalne linijki Golomba — wszystkie różnice pozycji różne, więc żaden produkt FWM nie trafia w kanał. */
const GOLOMB: Record<number, number[]> = {
  2: [0, 1],
  3: [0, 1, 3],
  4: [0, 1, 4, 6],
  5: [0, 1, 4, 9, 11],
  6: [0, 1, 4, 10, 12, 17],
  7: [0, 1, 4, 10, 18, 23, 25],
  8: [0, 1, 4, 9, 15, 22, 32, 34],
};

type Spacing = '200' | '100' | '50' | '25';
type Layout = 'equal' | 'golomb';

const FRAME: Frame = { W: 640, H: 300, pad: { top: 40, right: 20, bottom: 44, left: 20 } };

export default function FourWaveMixing() {
  const [n, setN] = useState(3);
  const [spacing, setSpacing] = useState<Spacing>('100');
  const [layout, setLayout] = useState<Layout>('equal');

  const dfThz = Number(spacing) / 1000;

  const data = useMemo(() => {
    const pos = layout === 'equal' ? Array.from({ length: n }, (_, i) => i) : GOLOMB[n];
    const centre = (pos[0] + pos[pos.length - 1]) / 2;
    const ch = pos.map((p) => p - Math.floor(centre)); // w jednostkach odstępu, kanał 0 = 193,1 THz
    // produkty: pary nieuporządkowane {i, j} (także i = j) i k ∉ {i, j}
    const prod = new Map<number, number>();
    let count = 0;
    for (let i = 0; i < n; i++)
      for (let j = i; j < n; j++)
        for (let k = 0; k < n; k++) {
          if (k === i || k === j) continue;
          const f = ch[i] + ch[j] - ch[k];
          const key = Math.round(f * 2);
          prod.set(key, (prod.get(key) ?? 0) + 1);
          count++;
        }
    const chKeys = new Set(ch.map((c) => Math.round(c * 2)));
    let onChannel = 0;
    prod.forEach((v, key) => {
      if (chKeys.has(key)) onChannel += v;
    });
    const all = [...ch, ...[...prod.keys()].map((k) => k / 2)];
    const span = Math.max(...all) - Math.min(...all);
    return { ch, prod, count, chKeys, onChannel, xMin: Math.min(...all) - 1, xMax: Math.max(...all) + 1, distinct: prod.size, span: Math.max(...ch) - Math.min(...ch), fullSpan: span };
  }, [n, layout]);

  const xPx = scale(data.xMin, data.xMax, FRAME.pad.left, FRAME.W - FRAME.pad.right);
  const base = FRAME.H - FRAME.pad.bottom;
  const maxStack = Math.max(1, ...data.prod.values());
  const chH = base - FRAME.pad.top;
  const prodUnit = Math.min(18, (chH * 0.55) / maxStack);
  const { hover, handlers } = usePointerX(FRAME, data.xMin, data.xMax);
  const hoverKey = hover !== null ? Math.round(hover * 2) : null;
  const toThz = (u: number) => F0 + u * dfThz;
  const toNm = (u: number) => (C_LIGHT / (toThz(u) * 1e12)) * 1e9;
  const formula = (n * n * (n - 1)) / 2;
  const barW = Math.max(2, Math.min(8, (FRAME.W - 40) / (data.xMax - data.xMin) / 3));

  const prodList = [...data.prod.entries()].sort((a, b) => a[0] - b[0]);
  const labelEvery = Math.ceil((data.xMax - data.xMin) / 12);

  return (
    <VizCard
      id="fwm"
      title="Multipleksacja DWDM i mieszanie czterofalowe (FWM)"
      source="Podręcznik, rozdz. 5.4, wzory (5.4.3)–(5.4.4), rys. 5.7–5.8"
      intro={
        <>
          Kanały DWDM leżą na siatce od 193,1 THz co 200/100/50/25 GHz. Trzy fale o częstotliwościach <F>f<sub>i</sub>, f<sub>j</sub>, f<sub>k</sub></F> generują nową falę{' '}
          <F>f<sub>ijk</sub> = f<sub>i</sub> + f<sub>j</sub> − f<sub>k</sub></F> (<F>i, j ≠ k</F>); z <F>N</F> fal powstaje <F>L = N²(N − 1)/2</F> produktów. Przy równych
          odstępach wiele z nich pada dokładnie na kanały (przesłuchy).
        </>
      }
    >
      <div className="flex flex-col gap-2 mb-3 text-[15px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">Odstęp międzykanałowy:</span>
          <VizToggle<Spacing>
            label="Odstęp międzykanałowy"
            value={spacing}
            onChange={setSpacing}
            options={(['200', '100', '50', '25'] as Spacing[]).map((s) => ({ value: s, label: `${s} GHz` }))}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">Rozmieszczenie kanałów:</span>
          <VizToggle<Layout>
            label="Rozmieszczenie kanałów"
            value={layout}
            onChange={setLayout}
            options={[
              { value: 'equal', label: 'równe odstępy' },
              { value: 'golomb', label: 'nierówne odstępy' },
            ]}
          />
        </div>
      </div>
      <VizControls>
        <VizSlider label="Liczba fal podstawowych N" value={n} min={2} max={8} step={1} onChange={setN} display={String(n)} />
      </VizControls>

      <VizLegend
        items={[
          { name: 'kanał (fala podstawowa)', color: VIZ_COLORS[0] },
          { name: 'produkt FWM poza kanałem', color: VIZ_COLORS[1] },
          { name: 'produkt FWM na częstotliwości kanału', color: VIZ_COLORS[2] },
        ]}
      />

      <VizFigure caption="Wysokość słupka produktu ∝ liczbie produktów o tej samej częstotliwości (moc poglądowa). Najedź, aby odczytać częstotliwość i długość fali.">
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Widmo kanałów DWDM i produktów mieszania czterofalowego" {...handlers}>
          <line x1={FRAME.pad.left} x2={FRAME.W - FRAME.pad.right} y1={base} y2={base} stroke={VIZ_AXIS.text} />
          {Array.from({ length: Math.floor((data.xMax - data.xMin) / labelEvery) + 1 }, (_, i) => Math.ceil(data.xMin) + i * labelEvery)
            .filter((u) => u <= data.xMax)
            .map((u) => (
              <g key={u}>
                <line x1={xPx(u)} x2={xPx(u)} y1={base} y2={base + 4} stroke={VIZ_AXIS.text} />
                <text x={xPx(u)} y={base + 18} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text} fontFamily="monospace">
                  {fmt(toThz(u), spacing === '25' ? 3 : 2)}
                </text>
              </g>
            ))}
          <text x={FRAME.W / 2} y={FRAME.H - 6} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>
            Częstotliwość [THz]
          </text>
          {data.ch.map((c, i) => (
            <rect key={`c${i}`} x={xPx(c) - barW / 2} y={FRAME.pad.top} width={barW} height={chH} fill={VIZ_COLORS[0]} rx={1} />
          ))}
          {prodList.map(([key, cnt]) => {
            const u = key / 2;
            const hit = data.chKeys.has(key);
            const h = cnt * prodUnit;
            return (
              <rect
                key={`p${key}`}
                x={xPx(u) - barW / 2 + (hit ? barW + 1 : 0)}
                y={base - h}
                width={barW}
                height={h}
                fill={hit ? VIZ_COLORS[2] : VIZ_COLORS[1]}
                rx={1}
              />
            );
          })}
          {hover !== null && hoverKey !== null && (
            <g pointerEvents="none">
              <line x1={xPx(hoverKey / 2)} x2={xPx(hoverKey / 2)} y1={FRAME.pad.top - 8} y2={base} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              <text x={Math.min(Math.max(xPx(hoverKey / 2), 110), FRAME.W - 110)} y={FRAME.pad.top - 14} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
                {fmt(toThz(hoverKey / 2), 3)} THz · {fmt(toNm(hoverKey / 2), 2)} nm · {data.chKeys.has(hoverKey) ? 'kanał' : ''}
                {data.prod.get(hoverKey) ? ` ${data.prod.get(hoverKey)}× FWM` : ''}
              </text>
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={['Wielkość', 'Wartość']}
        rows={[
          [<>Liczba produktów L = N²(N − 1)/2</>, <span className="font-mono">{formula} (zliczone: {data.count})</span>],
          ['Różne częstotliwości produktów', <span className="font-mono">{data.distinct}</span>],
          ['Produkty padające na kanały (przesłuchy)', <span className={`font-mono ${data.onChannel ? 'text-red' : ''}`}>{data.onChannel}</span>],
          ['Pasmo zajęte przez kanały', <span className="font-mono">{fmt(data.span * Number(spacing), 0)} GHz ({fmt(Math.abs(toNm(data.ch[0]) - toNm(data.ch[data.ch.length - 1])), 2)} nm)</span>],
        ]}
      />
      <VizNote>
        Dla N = 2 powstają dokładnie dwie składowe 2f₁ − f₂ i 2f₂ − f₁ (rys. 5.8). Nierówne odstępy (tu: linijka Golomba — wszystkie różnice odstępów różne)
        sprawiają, że żaden produkt nie pada na kanał, ale kosztem szerszego pasma. Skuteczność FWM maleje ze wzrostem współczynnika dyspersji — stąd włókna
        NZDSF (G.655) w systemach DWDM. Długość fali z λν = c (przyjęto n = 1).
      </VizNote>
    </VizCard>
  );
}
