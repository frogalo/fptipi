import type React from 'react';

/** Liczba w formacie pl-PL (przecinek dziesiętny) z ustaloną liczbą miejsc po przecinku. */
export const fmt = (v: number, digits = 2) =>
  v.toLocaleString('pl-PL', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Pozycja wskaźnika (0..1) względem szerokości elementu SVG. */
export function pointerFrac(e: React.PointerEvent<SVGSVGElement>, vbWidth: number, x0: number, x1: number) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * vbWidth;
  return Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
}
