import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { F, fmt, pathOf, scale, usePointerX, type Frame } from './common';

/**
 * Rodzaje modulacji (rozdz. 5.1–5.2, wzory 5.2.1–5.2.9, rys. 5.1–5.2).
 *  AM: E = E0(1 + m·cos 2πft)·sin(2πFt)                         (5.2.1)
 *  FM: E = E0·sin(2πFt + (ΔF/f)·sin 2πft),  f_ch = F + ΔF·cos 2πft (5.2.6–5.2.7)
 *  PM: E = E0·sin(2πFt + Δφ·cos 2πft)                           (5.2.8)
 * Cyfrowe (rys. 5.2): ASK — kluczowanie amplitudy, FSK — częstotliwości, PSK — fazy.
 */

type Kind = 'AM' | 'FM' | 'PM' | 'ASK' | 'FSK' | 'PSK';

const BITS = [1, 0, 1, 1, 0, 0, 1, 0];
const F_CARRIER = 16; // okresy nośnej w oknie (analogowe)
const F_MOD = 1; // okresy sygnału modulującego w oknie
const CYCLES_PER_BIT = 2; // nośna cyfrowa

const FRAME: Frame = { W: 640, H: 390, pad: { top: 10, right: 12, bottom: 24, left: 104 } };
const PANEL_H = 110;
const GAP = 13;
const xPx = scale(0, 1, FRAME.pad.left, FRAME.W - FRAME.pad.right);
const panelY = (i: number) => FRAME.pad.top + i * (PANEL_H + GAP);

const TAU = 2 * Math.PI;

export default function Modulation() {
  const [kind, setKind] = useState<Kind>('AM');
  const [m, setM] = useState(0.6);
  const [dF, setDF] = useState(8); // ΔF w jednostkach f (okresy/okno)
  const [dPhi, setDPhi] = useState(2); // rad
  const { hover, handlers } = usePointerX(FRAME, 0, 1);

  const digital = kind === 'ASK' || kind === 'FSK' || kind === 'PSK';

  const bitAt = (t: number) => BITS[Math.min(BITS.length - 1, Math.floor(t * BITS.length))];
  const fc = digital ? CYCLES_PER_BIT * BITS.length : F_CARRIER;

  const modulating = (t: number) => (digital ? bitAt(t) * 2 - 1 : Math.cos(TAU * F_MOD * t));

  const modulated = useMemo(() => {
    // dla FSK — faza ciągła: całkujemy częstotliwość chwilową
    return (t: number): number => {
      switch (kind) {
        case 'AM':
          return ((1 + m * Math.cos(TAU * F_MOD * t)) * Math.sin(TAU * fc * t)) / (1 + m);
        case 'FM':
          return Math.sin(TAU * F_CARRIER * t + (dF / F_MOD) * Math.sin(TAU * F_MOD * t));
        case 'PM':
          return Math.sin(TAU * F_CARRIER * t + dPhi * Math.cos(TAU * F_MOD * t));
        case 'ASK':
          return bitAt(t) * Math.sin(TAU * fc * t);
        case 'PSK':
          return Math.sin(TAU * fc * t + (bitAt(t) ? 0 : Math.PI));
        case 'FSK': {
          // f1 = 1,5·fc dla „1”, f0 = 0,75·fc dla „0”; faza ciągła
          const n = BITS.length;
          let ph = 0;
          const k = Math.min(n - 1, Math.floor(t * n));
          for (let i = 0; i < k; i++) ph += TAU * (BITS[i] ? 1.5 : 0.75) * fc * (1 / n);
          ph += TAU * (BITS[k] ? 1.5 : 0.75) * fc * (t - k / n);
          return Math.sin(ph);
        }
      }
    };
  }, [kind, m, dF, dPhi, fc]);

  /** częstotliwość chwilowa w jednostkach okresów na okno */
  const fInst = (t: number) => {
    switch (kind) {
      case 'FM':
        return F_CARRIER + dF * Math.cos(TAU * F_MOD * t);
      case 'PM':
        return F_CARRIER - dPhi * F_MOD * Math.sin(TAU * F_MOD * t);
      case 'FSK':
        return (bitAt(t) ? 1.5 : 0.75) * fc;
      default:
        return fc;
    }
  };

  const paths = useMemo(() => {
    const N = 1600;
    const mk = (fn: (t: number) => number, panel: number) => {
      const y = scale(-1.15, 1.15, panelY(panel) + PANEL_H, panelY(panel));
      const pts: [number, number][] = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        pts.push([xPx(t), y(fn(t))]);
      }
      return pathOf(pts);
    };
    const env =
      kind === 'AM'
        ? [1, -1].map((s) => mk((t) => (s * (1 + m * Math.cos(TAU * F_MOD * t))) / (1 + m), 2))
        : [];
    return {
      carrier: mk((t) => Math.sin(TAU * fc * t), 0),
      signal: mk(modulating, 1),
      out: mk(modulated, 2),
      env,
    };
  }, [kind, m, dF, dPhi, fc, modulated]);

  const labels = ['a) fala nośna', digital ? 'b) sygnał cyfrowy' : 'b) sygnał modulujący', 'c) sygnał zmodulowany'];

  const readout: React.ReactNode[][] = (() => {
    switch (kind) {
      case 'AM':
        return [
          ['Głębokość modulacji m = M/C', <span className="font-mono">{fmt(m, 2)} ({fmt(m * 100, 0)}%)</span>],
          ['Widmo (5.2.3): nośna F i wstęgi F ± f', <span className="font-mono">amplitudy E₀ · E₀m/2 · E₀m/2 = 1 · {fmt(m / 2, 2)} · {fmt(m / 2, 2)}</span>],
        ];
      case 'FM':
        return [
          ['Szczytowa dewiacja częstotliwości ΔF', <span className="font-mono">{fmt(dF, 1)}·f</span>],
          ['Zakres częstotliwości chwilowej F ± ΔF', <span className="font-mono">{fmt(F_CARRIER - dF, 1)}…{fmt(F_CARRIER + dF, 1)} (F = {F_CARRIER})</span>],
        ];
      case 'PM':
        return [
          ['Dewiacja fazy Δφ', <span className="font-mono">{fmt(dPhi, 2)} rad</span>],
          ['Dewiacja częstotliwości Δφ·f (5.2.9) — rośnie z f', <span className="font-mono">{fmt(dPhi * F_MOD, 2)} (F = {F_CARRIER})</span>],
        ];
      case 'ASK':
        return [['„1” / „0”', 'nośna nadawana / wygaszona (kluczowanie amplitudy, w optyce: modulacja mocy lasera)']];
      case 'FSK':
        return [['„1” / „0”', <span className="font-mono">f₁ = 1,5·F / f₀ = 0,75·F (faza ciągła)</span>]];
      case 'PSK':
        return [['„1” / „0”', <span className="font-mono">faza 0 / π</span>]];
    }
  })();

  return (
    <VizCard
      id="modulacja"
      title="Rodzaje modulacji: AM, FM, PM oraz ASK, FSK, PSK"
      source="Podręcznik, rozdz. 5.2, wzory (5.2.1)–(5.2.9), rys. 5.1–5.2"
      intro={
        <>
          Modulacja to zmiana parametru fali nośnej przez sygnał informacyjny. AM: <F>E(t) = E₀(1 + m·cos 2πft)·sin 2πFt</F>; FM:{' '}
          <F>f<sub>ch</sub>(t) = F + ΔF·cos 2πft</F>; PM: <F>E(t) = E₀ sin[2πFt + Δφ·cos 2πft]</F>. Wersje cyfrowe kluczują amplitudę, częstotliwość lub fazę
          zgodnie z bitami. Najedź na wykres, aby odczytać częstotliwość chwilową.
        </>
      }
    >
      <div className="mb-3">
        <VizToggle<Kind>
          label="Rodzaj modulacji"
          value={kind}
          onChange={setKind}
          options={(['AM', 'FM', 'PM', 'ASK', 'FSK', 'PSK'] as Kind[]).map((k) => ({ value: k, label: k }))}
        />
      </div>
      {(kind === 'AM' || kind === 'FM' || kind === 'PM') && (
        <VizControls>
          {kind === 'AM' && <VizSlider label="Głębokość modulacji m" value={m} min={0} max={1} step={0.05} onChange={setM} display={fmt(m, 2)} />}
          {kind === 'FM' && <VizSlider label="Dewiacja częstotliwości ΔF" value={dF} min={0} max={14} step={0.5} onChange={setDF} display={`${fmt(dF, 1)}·f`} />}
          {kind === 'PM' && <VizSlider label="Dewiacja fazy Δφ" value={dPhi} min={0} max={6} step={0.1} onChange={setDPhi} display={`${fmt(dPhi, 1)} rad`} />}
        </VizControls>
      )}

      <VizLegend
        items={[
          { name: 'fala nośna', color: VIZ_COLORS[0] },
          { name: digital ? 'sygnał cyfrowy' : 'sygnał modulujący', color: VIZ_COLORS[1] },
          { name: 'sygnał zmodulowany', color: VIZ_COLORS[2] },
        ]}
      />

      <VizFigure caption={digital ? `Bity: ${BITS.join(' ')}; ${CYCLES_PER_BIT} okresy nośnej na bit.` : `Nośna F = ${F_CARRIER}·f (f — częstotliwość sygnału modulującego). Amplitudy znormalizowane.`}>
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label={`Przebiegi czasowe modulacji ${kind}`} {...handlers}>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <line x1={FRAME.pad.left} x2={FRAME.W - FRAME.pad.right} y1={panelY(i) + PANEL_H / 2} y2={panelY(i) + PANEL_H / 2} stroke={VIZ_AXIS.grid} />
              <line x1={FRAME.pad.left} x2={FRAME.pad.left} y1={panelY(i)} y2={panelY(i) + PANEL_H} stroke={VIZ_AXIS.text} />
              <text x={8} y={panelY(i) + PANEL_H / 2 + 4} fontSize={12} fill={VIZ_AXIS.text}>
                {labels[i]}
              </text>
            </g>
          ))}
          {digital &&
            BITS.map((b, k) => (
              <g key={k}>
                {k > 0 && <line x1={xPx(k / BITS.length)} x2={xPx(k / BITS.length)} y1={panelY(1)} y2={panelY(2) + PANEL_H} stroke={VIZ_AXIS.grid} strokeDasharray="2 3" />}
                <text x={xPx((k + 0.5) / BITS.length)} y={panelY(1) + 12} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
                  {b}
                </text>
              </g>
            ))}
          <path d={paths.carrier} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={1.5} />
          <path d={paths.signal} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={2} />
          {paths.env.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={1.5} strokeDasharray="5 4" />
          ))}
          <path d={paths.out} fill="none" stroke={VIZ_COLORS[2]} strokeWidth={1.5} />
          <text x={FRAME.W - FRAME.pad.right} y={FRAME.H - 6} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text}>
            czas t →
          </text>
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={xPx(hover)} x2={xPx(hover)} y1={FRAME.pad.top} y2={panelY(2) + PANEL_H} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={[kind, hover !== null ? `t = ${fmt(hover, 3)} okna` : 'Wartość']}
        rows={[
          ...readout,
          ...(hover !== null
            ? [['Częstotliwość chwilowa f_ch(t) = (1/2π)·dθ/dt', <span className="font-mono">{fmt(fInst(hover), 2)} okresów/okno</span>]]
            : []),
        ]}
      />
      <VizNote>
        W PM dewiacja częstotliwości jest proporcjonalna do częstotliwości sygnału modulującego (Δφ·f), a w FM od niej nie zależy. W łączu optycznym
        modulacja może być bezpośrednia (zmiana prądu zasilania lasera) lub zewnętrzna (modulator za laserem). Częstotliwości są poglądowe (rzeczywista nośna
        optyczna ≈ 193 THz).
      </VizNote>
    </VizCard>
  );
}
