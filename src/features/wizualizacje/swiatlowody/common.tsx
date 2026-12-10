import React, { useCallback, useState } from 'react';
import { VIZ_AXIS } from '../ui';

/** Stałe w wartościach podawanych w podręczniku (rozdz. 4.5). */
export const C_LIGHT = 3e8; // m/s
export const H_PLANCK = 6.626e-34; // J·s

/** Liczba w formacie pl-PL (przecinek dziesiętny). */
export function fmt(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '—';
  return v.toLocaleString('pl-PL', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

/** Liczba w formacie pl-PL ze stałą liczbą miejsc po przecinku. */
export function fmtFixed(v: number, digits = 1): string {
  if (!Number.isFinite(v)) return '—';
  return v.toLocaleString('pl-PL', { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

/** Czas w s → czytelny zapis (ps / ns / µs). */
export function fmtTime(s: number): string {
  const a = Math.abs(s);
  if (a < 1e-9) return `${fmt(s * 1e12, 1)} ps`;
  if (a < 1e-6) return `${fmt(s * 1e9, a < 1e-8 ? 2 : 1)} ns`;
  if (a < 1e-3) return `${fmt(s * 1e6, 2)} µs`;
  return `${fmt(s * 1e3, 2)} ms`;
}

/** Przepływność w b/s → kb/s / Mb/s / Gb/s. */
export function fmtRate(b0: number): string {
  if (b0 >= 1e9) return `${fmt(b0 / 1e9, 2)} Gb/s`;
  if (b0 >= 1e6) return `${fmt(b0 / 1e6, b0 < 1e7 ? 2 : 1)} Mb/s`;
  return `${fmt(b0 / 1e3, 0)} kb/s`;
}

/** Skala liniowa domain → range. */
export function scale(d0: number, d1: number, r0: number, r1: number) {
  return (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

export interface Frame {
  W: number;
  H: number;
  pad: { top: number; right: number; bottom: number; left: number };
}

/** Odczyt współrzędnej x wykresu z pozycji wskaźnika (mysz/dotyk). */
export function usePointerX(frame: Frame, xMin: number, xMax: number) {
  const [hover, setHover] = useState<number | null>(null);
  const onMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * frame.W;
      const v = xMin + ((x - frame.pad.left) / (frame.W - frame.pad.left - frame.pad.right)) * (xMax - xMin);
      setHover(Math.min(xMax, Math.max(xMin, v)));
    },
    [frame, xMin, xMax],
  );
  const onLeave = useCallback(() => setHover(null), []);
  // Klawiatura: fokus na wykresie stawia kursor odczytu, strzałki go przesuwają (Shift = większy krok)
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<SVGSVGElement>) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const step = ((xMax - xMin) / 50) * (e.shiftKey ? 5 : 1);
      setHover((h) => {
        const cur = h ?? (xMin + xMax) / 2;
        const next =
          e.key === 'Home' ? xMin : e.key === 'End' ? xMax : cur + (e.key === 'ArrowRight' ? step : -step);
        return Math.min(xMax, Math.max(xMin, next));
      });
    },
    [xMin, xMax],
  );
  const onFocus = useCallback(() => setHover((h) => h ?? (xMin + xMax) / 2), [xMin, xMax]);
  return {
    hover,
    handlers: {
      onPointerMove: onMove,
      onPointerDown: onMove,
      onPointerLeave: onLeave,
      onKeyDown,
      onFocus,
      onBlur: onLeave,
      tabIndex: 0,
    },
  };
}

/** Siatka + etykiety osi (tylko kolory tokenów osi). */
export function Axes({
  frame,
  xTicks,
  yTicks,
  xLabel,
  yLabel,
}: {
  frame: Frame;
  xTicks: { px: number; label: string }[];
  yTicks: { px: number; label: string }[];
  xLabel: string;
  yLabel: string;
}) {
  const { W, H, pad } = frame;
  const midY = (H - pad.bottom + pad.top) / 2;
  return (
    <g>
      {yTicks.map((t, i) => (
        <g key={`y${i}`}>
          <line x1={pad.left} x2={W - pad.right} y1={t.px} y2={t.px} stroke={VIZ_AXIS.grid} strokeWidth={1} />
          <text x={pad.left - 8} y={t.px + 4} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
            {t.label}
          </text>
        </g>
      ))}
      {xTicks.map((t, i) => (
        <g key={`x${i}`}>
          <line x1={t.px} x2={t.px} y1={pad.top} y2={H - pad.bottom} stroke={VIZ_AXIS.grid} strokeWidth={1} strokeOpacity={0.5} />
          <text x={t.px} y={H - pad.bottom + 18} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
            {t.label}
          </text>
        </g>
      ))}
      <line x1={pad.left} x2={W - pad.right} y1={H - pad.bottom} y2={H - pad.bottom} stroke={VIZ_AXIS.text} strokeWidth={1} />
      <line x1={pad.left} x2={pad.left} y1={pad.top} y2={H - pad.bottom} stroke={VIZ_AXIS.text} strokeWidth={1} />
      <text x={(W + pad.left - pad.right) / 2} y={H - 6} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>
        {xLabel}
      </text>
      <text x={14} y={midY} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text} transform={`rotate(-90 14 ${midY})`}>
        {yLabel}
      </text>
    </g>
  );
}

/** Kółko-znacznik koloru serii w tabeli odczytu. */
export function Dot({ color }: { color: string }) {
  return <span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ background: color }} />;
}

/** Wzór w tekście (bez MathJax — komponenty są interaktywne). */
export function F({ children }: { children: React.ReactNode }) {
  return <span className="font-mono text-txt [overflow-wrap:anywhere]">{children}</span>;
}

/** Ścieżka SVG z listy punktów [x, y] w pikselach. */
export function pathOf(pts: [number, number][]): string {
  return pts.length ? `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}` : '';
}

/** Deterministyczny generator pseudolosowy (mulberry32) — wykres wygląda tak samo przy każdym renderze. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rozkład normalny (Box–Muller). */
export function gauss(rand: () => number): number {
  const u = Math.max(rand(), 1e-12);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Funkcja błędu (przybliżenie Abramowitza–Stegun 7.1.26). */
export function erf(x: number): number {
  const s = Math.sign(x);
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return s * y;
}
