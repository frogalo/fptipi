import React from 'react';
import { VIZ_AXIS } from '../ui';

/** Wspólne stałe i pomocniki dla wizualizacji rozdz. 6–7 (półprzewodniki, tranzystory, Flash). */

/** Stała Boltzmanna — podręcznik, wzór (6.1.2): k = 1,38·10⁻²³ J/K = 8,62·10⁻⁵ eV/K. */
export const K_EV = 8.62e-5;
export const K_J = 1.38e-23;
/** Stała Plancka — podręcznik: h = 6,62·10⁻³⁴ J·s. */
export const H_J = 6.62e-34;
export const M0 = 9.109e-31;
export const Q_E = 1.602e-19;

export const fmt = (v: number, digits = 2) =>
  v.toLocaleString('pl-PL', { maximumFractionDigits: digits, minimumFractionDigits: 0 });

export const fmtFixed = (v: number, digits = 2) =>
  v.toLocaleString('pl-PL', { maximumFractionDigits: digits, minimumFractionDigits: digits });

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (s: string) => s.split('').map((c) => SUP[c] ?? c).join('');

/** Zapis naukowy po polsku: 1,23·10²¹. */
export function fmtSci(v: number, digits = 2) {
  if (v === 0) return '0';
  if (!Number.isFinite(v)) return '∞';
  const e = Math.floor(Math.log10(Math.abs(v)));
  const m = v / 10 ** e;
  const mStr = fmtFixed(m, digits);
  if (mStr === fmtFixed(10, digits)) return `1·10${sup(String(e + 1))}`;
  return `${mStr}·10${sup(String(e))}`;
}

export const pow10Label = (e: number) => `10${sup(String(e))}`;

/** Współrzędna x wskaźnika w jednostkach viewBox. */
export function svgPointerX(e: React.PointerEvent<SVGSVGElement>, W: number) {
  const rect = e.currentTarget.getBoundingClientRect();
  return ((e.clientX - rect.left) / rect.width) * W;
}

export function svgPointerY(e: React.PointerEvent<SVGSVGElement>, H: number) {
  const rect = e.currentTarget.getBoundingClientRect();
  return ((e.clientY - rect.top) / rect.height) * H;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export interface Pad {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface FrameProps {
  W: number;
  H: number;
  pad: Pad;
  xTicks: { px: number; label: string }[];
  yTicks: { px: number; label: string }[];
  xLabel: React.ReactNode;
  yLabel: React.ReactNode;
}

/** Siatka + etykiety osi wykresu (kolory wyłącznie z VIZ_AXIS). */
export function ChartFrame({ W, H, pad, xTicks, yTicks, xLabel, yLabel }: FrameProps) {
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

/** Indeks dolny wewnątrz <text> SVG. */
export function Sub({ children }: { children: React.ReactNode }) {
  return (
    <tspan baselineShift="sub" fontSize="0.75em">
      {children}
    </tspan>
  );
}

/** Kropka koloru serii do tabel odczytu. */
export function Swatch({ color, dashed }: { color: string; dashed?: boolean }) {
  return dashed ? (
    <span className="inline-block w-4 h-0 mr-2 align-middle" style={{ borderTop: `3px dashed ${color}` }} />
  ) : (
    <span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ background: color }} />
  );
}

/** Ścieżka SVG z listy punktów (pomija punkty niefinitywne). */
export function pathFrom(points: [number, number][]) {
  let d = '';
  let pen = false;
  for (const [x, y] of points) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    pen = true;
  }
  return d;
}
