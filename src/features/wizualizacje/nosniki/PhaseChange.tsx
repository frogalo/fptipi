import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizSlider, VizToggle, makeChartKeyHandler } from '../ui';
import { fmt, pointerFrac } from './format';
import {
  HEAT_K,
  P_READ_MAX,
  P_WRITE_MAX,
  T_AMBIENT,
  T_ERASE,
  T_MELT,
  type RwAction,
  type RwPhase,
  rwAction,
  rwApply,
  rwPeakTemp,
} from './physics';

/**
 * CD-RW — przemiana fazowa stopu Ag–In–Sb–Te (rozdz. 8.2, rys. 8.4–8.5).
 * Moc lasera → temperatura plamki → zapis (amorficzna), kasowanie (krystaliczna) lub odczyt (bez zmian).
 */

const W = 640;
const H = 300;
const PAD = { top: 14, right: 16, bottom: 42, left: 52 };
const T_MAX = 700;
const xP = (p: number) => PAD.left + (p / P_WRITE_MAX) * (W - PAD.left - PAD.right);
const yT = (t: number) => H - PAD.bottom - (t / T_MAX) * (H - PAD.top - PAD.bottom);

const P_ERASE_MIN = (T_ERASE - T_AMBIENT) / HEAT_K;
const P_WRITE_MIN = (T_MELT - T_AMBIENT) / HEAT_K;

const ACTION_LABEL: Record<RwAction, string> = {
  odczyt: 'Odczyt — stan warstwy bez zmian',
  brak: 'Za mało na kasowanie, za dużo na odczyt — bez zmian',
  kasowanie: 'Kasowanie (wyżarzanie) → struktura krystaliczna',
  zapis: 'Zapis: stopienie i szybkie chłodzenie → struktura amorficzna',
};

const INIT: RwPhase[] = ['kryst', 'kryst', 'amorf', 'amorf', 'kryst', 'kryst', 'kryst', 'amorf', 'kryst', 'kryst', 'amorf', 'kryst'];
const CELLS = INIT.length;

/** Pseudolosowe przesunięcia atomów dla struktury amorficznej (stałe między renderami). */
const JITTER = Array.from({ length: 64 }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453, Math.sin(i * 78.233) * 12345.678].map((v) => (v - Math.floor(v) - 0.5) * 7));

const PRESETS = [
  { value: 'odczyt', label: 'Odczyt · 2 mW', p: 2 },
  { value: 'kasowanie', label: 'Kasowanie · 7 mW', p: 7 },
  { value: 'zapis', label: 'Zapis · 15 mW', p: 15 },
] as const;

export default function PhaseChange() {
  const [p, setP] = useState(15);
  const [cells, setCells] = useState<RwPhase[]>(INIT);
  const [last, setLast] = useState<string | null>(null);

  const t = rwPeakTemp(p);
  const action = rwAction(p);
  const preset = PRESETS.find((x) => x.p === p)?.value ?? ('' as never);

  const pulse = (i: number) => {
    setCells((c) => c.map((v, j) => (j === i ? rwApply(v, p) : v)));
    const before = cells[i];
    const after = rwApply(before, p);
    setLast(
      action === 'odczyt'
        ? `Komórka ${i + 1}: odczyt — ${before === 'kryst' ? 'wysoki współczynnik odbicia (krystaliczna)' : 'niski współczynnik odbicia (amorficzna)'}`
        : `Komórka ${i + 1}: ${fmt(p, 1)} mW, ${fmt(t, 0)} °C → ${after === 'kryst' ? 'krystaliczna' : 'amorficzna'}${before === after ? ' (bez zmian)' : ''}`,
    );
  };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => setP(Math.round(pointerFrac(e, W, PAD.left, W - PAD.right) * P_WRITE_MAX * 10) / 10);
  const onPowerKey = makeChartKeyHandler(0, P_WRITE_MAX, p, setP, { step: 0.2, round: (v) => Math.round(v * 10) / 10 });

  const zones = useMemo(
    () => [
      { from: 0, to: P_READ_MAX, label: 'odczyt' },
      { from: P_ERASE_MIN, to: P_WRITE_MIN, label: 'kasowanie' },
      { from: P_WRITE_MIN, to: P_WRITE_MAX, label: 'zapis' },
    ],
    [],
  );

  const CH = 132;
  const cw = (W - 20) / CELLS;

  return (
    <VizCard
      id="cd-rw"
      title="CD-RW — zapis i kasowanie przemianą fazową"
      source="Podręcznik, rozdz. 8.2, rys. 8.4–8.5"
      intro={
        <>
          Warstwa nagrywana ze stopu Ag–In–Sb–Te zmienia strukturę pod wpływem temperatury, a temperaturę ustawia{' '}
          <b className="text-txt">moc lasera</b>. Zapis: podgrzanie powyżej temperatury topnienia (ok. 500–700 °C)
          i szybkie chłodzenie → <b className="text-txt">struktura amorficzna</b> (niski współczynnik odbicia, rozprasza
          światło). Kasowanie: wyżarzanie powyżej 200 °C → <b className="text-txt">struktura krystaliczna</b> (wysoce
          refleksyjna). Odczyt: moc do 3 mW, stan warstwy się nie zmienia. Wybierz moc i klikaj komórki ścieżki.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Moc lasera P" value={p} min={0} max={P_WRITE_MAX} step={0.1} onChange={setP} display={`${fmt(p, 1)} mW`} />
        <div className="flex flex-col gap-1 sm:col-span-1 lg:col-span-2">
          <span>Tryb</span>
          <VizToggle label="Tryb pracy lasera" value={preset} onChange={(v) => setP(PRESETS.find((x) => x.value === v)!.p)} options={PRESETS.map((x) => ({ value: x.value, label: x.label }))} />
        </div>
      </VizControls>

      <VizLegend
        items={[
          { name: 'Temperatura plamki T(P)', color: VIZ_COLORS[0] },
          { name: 'Próg kasowania 200 °C', color: VIZ_COLORS[2], dashed: true },
          { name: 'Topnienie ok. 500–700 °C', color: VIZ_COLORS[1], dashed: true },
        ]}
      />

      <VizFigure>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Temperatura warstwy nagrywanej w funkcji mocy lasera z progami kasowania i zapisu" tabIndex={0} onPointerMove={onMove} onPointerDown={onMove} onKeyDown={onPowerKey}>
          {zones.map((z) => (
            <g key={z.label}>
              <rect x={xP(z.from)} y={PAD.top} width={xP(z.to) - xP(z.from)} height={H - PAD.top - PAD.bottom} fill={VIZ_AXIS.grid} fillOpacity={z.label === action ? 0.45 : 0.15} />
              <text x={(xP(z.from) + xP(z.to)) / 2} y={PAD.top + 14} textAnchor="middle" fontSize={12} fontWeight={z.label === action ? 700 : 400} fill={z.label === action ? VIZ_AXIS.strong : VIZ_AXIS.text}>
                {z.label}
              </text>
            </g>
          ))}
          {[0, 100, 200, 300, 400, 500, 600, 700].map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={W - PAD.right} y1={yT(v)} y2={yT(v)} stroke={VIZ_AXIS.grid} strokeWidth={0.75} />
              <text x={PAD.left - 6} y={yT(v) + 4} textAnchor="end" fontSize={11} fontFamily="monospace" fill={VIZ_AXIS.text}>{v}</text>
            </g>
          ))}
          {[0, 3, 5, 10, 15].map((v) => (
            <text key={v} x={xP(v)} y={H - PAD.bottom + 16} textAnchor="middle" fontSize={11} fontFamily="monospace" fill={VIZ_AXIS.text}>{v}</text>
          ))}
          <text x={(W + PAD.left) / 2} y={H - 6} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>Moc lasera P [mW]</text>
          <text x={14} y={(H - PAD.bottom + PAD.top) / 2} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text} transform={`rotate(-90 14 ${(H - PAD.bottom + PAD.top) / 2})`}>Temperatura [°C]</text>

          <line x1={PAD.left} x2={W - PAD.right} y1={yT(T_ERASE)} y2={yT(T_ERASE)} stroke={VIZ_COLORS[2]} strokeWidth={2} strokeDasharray="6 4" />
          <rect x={PAD.left} y={yT(700)} width={W - PAD.left - PAD.right} height={yT(T_MELT) - yT(700)} fill={VIZ_COLORS[1]} fillOpacity={0.08} />
          <line x1={PAD.left} x2={W - PAD.right} y1={yT(T_MELT)} y2={yT(T_MELT)} stroke={VIZ_COLORS[1]} strokeWidth={2} strokeDasharray="6 4" />

          <line x1={xP(0)} y1={yT(rwPeakTemp(0))} x2={xP(P_WRITE_MAX)} y2={yT(rwPeakTemp(P_WRITE_MAX))} stroke={VIZ_COLORS[0]} strokeWidth={2} />
          <line x1={xP(p)} x2={xP(p)} y1={PAD.top} y2={H - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" pointerEvents="none" />
          <circle cx={xP(p)} cy={yT(t)} r={5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} pointerEvents="none" />
          <text x={xP(p) + (p > 11 ? -8 : 8)} y={yT(t) - 8} textAnchor={p > 11 ? 'end' : 'start'} fontSize={12} fontFamily="monospace" fill={VIZ_AXIS.strong} stroke={VIZ_AXIS.surface} strokeWidth={4} paintOrder="stroke" pointerEvents="none">
            {fmt(p, 1)} mW → {fmt(t, 0)} °C
          </text>
        </svg>
      </VizFigure>

      <p className="text-[15px] mt-3 mb-2"><b>{ACTION_LABEL[action]}</b></p>

      <VizLegend
        items={[
          { name: 'Krystaliczna — wysokie odbicie', color: VIZ_COLORS[0] },
          { name: 'Amorficzna — niskie odbicie (rozprasza)', color: VIZ_COLORS[1] },
        ]}
      />
      <VizFigure caption={last ?? 'Kliknij komórkę ścieżki, żeby wysłać w nią impuls lasera o wybranej mocy.'}>
        <svg viewBox={`0 0 ${W} ${CH}`} className="w-full min-w-[640px] h-auto select-none" role="group" aria-label="Ścieżka zapisu CD-RW: komórki krystaliczne i amorficzne">
          <text x={10} y={14} fontSize={11} fill={VIZ_AXIS.text}>Ścieżka zapisu</text>
          {cells.map((c, i) => {
            const x0 = 10 + i * cw;
            const col = c === 'kryst' ? VIZ_COLORS[0] : VIZ_COLORS[1];
            return (
              <g
                key={i}
                role="button"
                tabIndex={0}
                aria-label={`Komórka ${i + 1}: ${c === 'kryst' ? 'krystaliczna' : 'amorficzna'}. Wyślij impuls.`}
                className="cursor-pointer"
                onClick={() => pulse(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    pulse(i);
                  }
                }}
              >
                <rect x={x0 + 2} y={22} width={cw - 4} height={60} rx={6} fill={col} fillOpacity={0.12} stroke={col} strokeWidth={2} />
                {Array.from({ length: 16 }, (_, k) => {
                  const gx = k % 4;
                  const gy = Math.floor(k / 4);
                  const j = c === 'amorf' ? JITTER[(i * 16 + k) % JITTER.length] : [0, 0];
                  return <circle key={k} cx={x0 + 2 + (cw - 4) * ((gx + 0.5) / 4) + j[0]} cy={22 + 60 * ((gy + 0.5) / 4) + j[1]} r={2.6} fill={col} />;
                })}
                {/* odbita wiązka przy odczycie */}
                <line x1={x0 + cw / 2} x2={x0 + cw / 2} y1={92} y2={c === 'kryst' ? 122 : 102} stroke={col} strokeWidth={c === 'kryst' ? 4 : 2} strokeLinecap="round" />
              </g>
            );
          })}
          <text x={W - 10} y={CH - 2} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>długość kreski ∝ odbite światło</text>
        </svg>
      </VizFigure>

      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" onClick={() => { setCells((c) => c.map((v) => rwApply(v, p))); setLast(`Cała ścieżka: ${ACTION_LABEL[action].toLowerCase()}`); }} className="font-mono text-[14px] px-3 py-1.5 rounded-lg border border-line text-muted hover:text-txt cursor-pointer">
          Impuls na całą ścieżkę
        </button>
        <button type="button" onClick={() => { setCells(INIT); setLast(null); }} className="font-mono text-[14px] px-3 py-1.5 rounded-lg border border-line text-muted hover:text-txt cursor-pointer">
          Przywróć ścieżkę
        </button>
      </div>

      <VizNote>
        Z podręcznika: moc najwyższa 15 mW wypala obszary amorficzne, moc do 3 mW służy do odczytu, kasowanie wymaga
        powyżej 200 °C utrzymanych przez pewien czas; płytę można nagrać i skasować ok. 1000 razy. Liniowa zależność
        T = 25 °C + {HEAT_K} °C/mW · P oraz próg topnienia {T_MELT} °C (dolna granica zakresu 500–700 °C) to założenia
        modelu — podręcznik nie podaje tej zależności.
      </VizNote>
    </VizCard>
  );
}
