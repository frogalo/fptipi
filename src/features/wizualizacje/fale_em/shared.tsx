import React, { useId } from 'react';
import { VIZ_AXIS } from '../ui';

/** Prędkość światła w próżni wg podręcznika (2.2.4): c ≈ 3·10⁸ m/s. */
export const C = 3e8;
/** Impedancja falowa próżni (2.3.2): Z₀ = √(μ₀/ε₀) = 120π ≈ 377 Ω. */
export const Z0_VAC = 120 * Math.PI;

const MINUS = '−';

/** Liczba w formacie pl-PL (przecinek dziesiętny, znak minus „−”). */
export function fmt(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '—';
  return v.toLocaleString('pl-PL', { maximumFractionDigits: digits }).replace('-', MINUS);
}

/** Liczba z ustaloną liczbą cyfr znaczących (pl-PL). */
export function fmtSig(v: number, sig = 3): string {
  if (!Number.isFinite(v)) return '—';
  return v.toLocaleString('pl-PL', { maximumSignificantDigits: sig }).replace('-', MINUS);
}

/** Długość w metrach → najwygodniejsza jednostka. */
export function fmtLen(m: number, sig = 3): string {
  const a = Math.abs(m);
  if (a >= 1000) return `${fmtSig(m / 1000, sig)} km`;
  if (a >= 1) return `${fmtSig(m, sig)} m`;
  if (a >= 0.01) return `${fmtSig(m * 100, sig)} cm`;
  if (a >= 1e-3) return `${fmtSig(m * 1000, sig)} mm`;
  if (a >= 1e-6) return `${fmtSig(m * 1e6, sig)} µm`;
  return `${fmtSig(m * 1e9, sig)} nm`;
}

/** Częstotliwość podana w MHz → tekst. */
export function fmtFreqMHz(mhz: number): string {
  return mhz >= 1000 ? `${fmt(mhz / 1000, 3)} GHz` : `${fmt(mhz, 1)} MHz`;
}

/** Wzór w treści karty (bez MathJax — zwykły tekst Unicode). */
export function F({ children }: { children: React.ReactNode }) {
  return <span className="font-mono text-txt">{children}</span>;
}

/** Kropka koloru serii w tabeli odczytu. */
export function Dot({ color }: { color: string }) {
  return <span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ background: color }} />;
}

const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
export { deg, rad };

/* ------------------------------------------------------------------ */
/* Prosty wykres liniowy SVG (osie, siatka, serie, kursor).            */
/* ------------------------------------------------------------------ */

export interface ChartSeries {
  id: string;
  color: string;
  pts: [number, number][];
  dashed?: boolean;
}
export interface Tick {
  v: number;
  label: string;
}
export interface ChartScale {
  x: (v: number) => number;
  y: (v: number) => number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface ChartProps {
  ariaLabel: string;
  width?: number;
  height?: number;
  xDomain: [number, number];
  yDomain: [number, number];
  xLog?: boolean;
  xTicks: Tick[];
  yTicks: Tick[];
  xTitle: string;
  yTitle: string;
  series: ChartSeries[];
  /** Położenie kursora (w jednostkach osi X). */
  hoverX?: number | null;
  /** Kropki na przecięciu kursora z seriami. */
  hoverDots?: { id: string; color: string; y: number }[];
  onHoverX?: (x: number) => void;
  /** Kliknięcie / przeciąganie po wykresie. */
  onPickX?: (x: number) => void;
  overlay?: (s: ChartScale) => React.ReactNode;
  minWidth?: number;
}

export function LineChart({
  ariaLabel,
  width = 600,
  height = 320,
  xDomain,
  yDomain,
  xLog,
  xTicks,
  yTicks,
  xTitle,
  yTitle,
  series,
  hoverX,
  hoverDots,
  onHoverX,
  onPickX,
  overlay,
  minWidth = width,
}: ChartProps) {
  const clipId = `clip${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const pad = { top: 14, right: 18, bottom: 46, left: 56 };
  const left = pad.left;
  const right = width - pad.right;
  const top = pad.top;
  const bottom = height - pad.bottom;
  const tx = (v: number) => (xLog ? Math.log10(v) : v);
  const [x0, x1] = [tx(xDomain[0]), tx(xDomain[1])];
  const x = (v: number) => left + ((tx(v) - x0) / (x1 - x0)) * (right - left);
  const y = (v: number) => bottom - ((v - yDomain[0]) / (yDomain[1] - yDomain[0])) * (bottom - top);
  const invX = (px: number) => {
    const t = x0 + ((px - left) / (right - left)) * (x1 - x0);
    const tc = Math.min(x1, Math.max(x0, t));
    return xLog ? 10 ** tc : tc;
  };
  const scale: ChartScale = { x, y, left, right, top, bottom };

  const pathOf = (pts: [number, number][]) => {
    let d = '';
    let pen = false;
    for (const [px, py] of pts) {
      if (!Number.isFinite(px) || !Number.isFinite(py)) {
        pen = false;
        continue;
      }
      const sy = Math.max(-1e4, Math.min(1e4, y(py)));
      d += `${pen ? 'L' : 'M'}${x(px).toFixed(1)},${sy.toFixed(1)}`;
      pen = true;
    }
    return d;
  };

  const handle = (e: React.PointerEvent<SVGSVGElement>, down: boolean) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const v = invX(px);
    onHoverX?.(v);
    if (onPickX && (down || e.buttons > 0)) onPickX(v);
  };
  const interactive = Boolean(onHoverX || onPickX);
  // Klawiatura: strzałki przesuwają punkt odczytu/wyboru o 1/50 zakresu osi (Shift ×5)
  const onKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const curPx = hoverX !== undefined && hoverX !== null ? x(hoverX) : (left + right) / 2;
    const step = ((right - left) / 50) * (e.shiftKey ? 5 : 1);
    const v = invX(curPx + (e.key === 'ArrowRight' ? step : -step));
    onHoverX?.(v);
    onPickX?.(v);
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`w-full h-auto select-none ${interactive ? 'touch-pan-y cursor-crosshair' : ''}`}
      style={{ minWidth }}
      role="img"
      aria-label={ariaLabel}
      onPointerMove={interactive ? (e) => handle(e, false) : undefined}
      onPointerDown={interactive ? (e) => handle(e, true) : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      tabIndex={interactive ? 0 : undefined}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={left} y={top} width={right - left} height={bottom - top} />
        </clipPath>
      </defs>
      {yTicks.map((t) => (
        <g key={`y${t.v}`}>
          <line x1={left} x2={right} y1={y(t.v)} y2={y(t.v)} stroke={VIZ_AXIS.grid} strokeWidth={1} />
          <text x={left - 8} y={y(t.v) + 4} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
            {t.label}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={`x${t.v}`}>
          <line x1={x(t.v)} x2={x(t.v)} y1={top} y2={bottom} stroke={VIZ_AXIS.grid} strokeWidth={1} opacity={0.5} />
          <text x={x(t.v)} y={bottom + 18} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
            {t.label}
          </text>
        </g>
      ))}
      <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={VIZ_AXIS.text} strokeWidth={1} />
      <line x1={left} x2={left} y1={top} y2={bottom} stroke={VIZ_AXIS.text} strokeWidth={1} />
      <text x={(left + right) / 2} y={height - 6} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>
        {xTitle}
      </text>
      <text
        x={14}
        y={(top + bottom) / 2}
        textAnchor="middle"
        fontSize={12}
        fill={VIZ_AXIS.text}
        transform={`rotate(-90 14 ${(top + bottom) / 2})`}
      >
        {yTitle}
      </text>

      <g clipPath={`url(#${clipId})`}>
        {series.map((s) => (
          <path
            key={s.id}
            d={pathOf(s.pts)}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeDasharray={s.dashed ? '6 4' : undefined}
          />
        ))}
        {overlay?.(scale)}
      </g>

      {hoverX != null && (
        <g pointerEvents="none">
          <line x1={x(hoverX)} x2={x(hoverX)} y1={top} y2={bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
          {hoverDots?.map((d) =>
            Number.isFinite(d.y) && d.y >= yDomain[0] && d.y <= yDomain[1] ? (
              <circle key={d.id} cx={x(hoverX)} cy={y(d.y)} r={4.5} fill={d.color} stroke={VIZ_AXIS.surface} strokeWidth={2} />
            ) : null,
          )}
        </g>
      )}
    </svg>
  );
}

/** Odcinek ze strzałką w połowie długości (promień, wektor). */
export function Ray({
  from,
  to,
  color,
  dashed,
  opacity = 1,
}: {
  from: [number, number];
  to: [number, number];
  color: string;
  dashed?: boolean;
  opacity?: number;
}) {
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const s = 8;
  const tip: [number, number] = [mx + Math.cos(a) * s, my + Math.sin(a) * s];
  const b1: [number, number] = [mx - Math.cos(a) * s + Math.sin(a) * s * 0.7, my - Math.sin(a) * s - Math.cos(a) * s * 0.7];
  const b2: [number, number] = [mx - Math.cos(a) * s - Math.sin(a) * s * 0.7, my - Math.sin(a) * s + Math.cos(a) * s * 0.7];
  return (
    <g opacity={opacity}>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={2} strokeDasharray={dashed ? '6 4' : undefined} />
      <polygon points={`${tip.join(',')} ${b1.join(',')} ${b2.join(',')}`} fill={color} />
    </g>
  );
}
