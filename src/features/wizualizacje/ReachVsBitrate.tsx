import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from './ui';

/**
 * Zasięg łącza w funkcji przepływności (Moduł 2, rozdz. 4.1–4.3, rys. 9–11).
 * Zasięg = min(ograniczenie tłumieniem, ograniczenie dyspersją).
 *  - tłumienie:  L = (P_S − P_C − P_m − 10·log10(n0·h·f·B0 / 1 mW)) / α
 *  - dyspersja:  L = (B0L) / B0, z B0L = c/(2(n1−n2)) | c·n1/(n1−n2)² | 1/(4|D|σλ)
 */

const H = 6.62607e-34;
const C = 3e8;

interface Series {
  id: string;
  name: string;
  lambdaNm: number;
  alpha: number; // dB/km
  photons: number; // fotony/bit
  /** iloczyn B0L [b/s·km] dla danych suwaków */
  b0l: (sigmaNm: number) => number;
  color: string; // CSS var
}

const N1 = 1.46;
const N2 = 1.44;

const SERIES: Series[] = [
  { id: 'mmf-step', name: 'MMF skokowy · 870 nm', lambdaNm: 870, alpha: 2.5, photons: 300, b0l: () => C / (2 * (N1 - N2)), color: VIZ_COLORS[0] },
  { id: 'mmf-grad', name: 'MMF gradientowy · 870 nm', lambdaNm: 870, alpha: 2.5, photons: 300, b0l: () => (C * N1) / (N1 - N2) ** 2, color: VIZ_COLORS[1] },
  { id: 'smf-1300', name: 'SMF · 1300 nm (D = 1)', lambdaNm: 1300, alpha: 0.35, photons: 300, b0l: (s) => 1 / (4 * 1e-12 * 1 * s), color: VIZ_COLORS[2] },
  { id: 'smf-1550', name: 'SMF · 1550 nm (D = 18)', lambdaNm: 1550, alpha: 0.2, photons: 1000, b0l: (s) => 1 / (4 * 1e-12 * 18 * s), color: VIZ_COLORS[3] },
];

// b0l w [b/s·m] dla MMF (z c w m/s) → przelicz na [b/s·km]
function b0lKm(s: Series, sigma: number) {
  const v = s.b0l(sigma);
  return s.id.startsWith('mmf') ? v / 1000 : v;
}

function attLimitKm(s: Series, b0: number, ps: number, losses: number) {
  const f = C / (s.lambdaNm * 1e-9);
  const prDbm = 10 * Math.log10((s.photons * H * f * b0) / 1e-3);
  return (ps - losses - prDbm) / s.alpha;
}

const X_MIN = 5; // log10(1e5) = 0,1 Mb/s
const X_MAX = 10; // 10 Gb/s
const Y_MIN = 0; // 1 km
const Y_MAX = 3; // 1000 km

const W = 640;
const HGT = 360;
const PAD = { top: 16, right: 16, bottom: 44, left: 52 };

const xPx = (lg: number) => PAD.left + ((lg - X_MIN) / (X_MAX - X_MIN)) * (W - PAD.left - PAD.right);
const yPx = (lg: number) => HGT - PAD.bottom - ((lg - Y_MIN) / (Y_MAX - Y_MIN)) * (HGT - PAD.top - PAD.bottom);

function fmtRate(b0: number) {
  if (b0 >= 1e9) return `${(b0 / 1e9).toLocaleString('pl-PL', { maximumFractionDigits: 2 })} Gb/s`;
  if (b0 >= 1e6) return `${(b0 / 1e6).toLocaleString('pl-PL', { maximumFractionDigits: 1 })} Mb/s`;
  return `${(b0 / 1e3).toLocaleString('pl-PL', { maximumFractionDigits: 0 })} kb/s`;
}
const fmtKm = (km: number) => (km < 1 ? '< 1 km' : `${km.toLocaleString('pl-PL', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`);

export default function ReachVsBitrate() {
  const [ps, setPs] = useState(0);
  const [losses, setLosses] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [hoverLg, setHoverLg] = useState<number | null>(8.5);

  const curves = useMemo(() => {
    return SERIES.map((s) => {
      const pts: string[] = [];
      for (let lg = X_MIN; lg <= X_MAX + 1e-9; lg += 0.02) {
        const b0 = 10 ** lg;
        const L = Math.min(attLimitKm(s, b0, ps, losses), b0lKm(s, sigma) / b0);
        const ly = Math.log10(Math.max(L, 10 ** (Y_MIN - 0.5)));
        if (ly < Y_MIN || ly > Y_MAX) {
          if (ly > Y_MAX) pts.push(`${xPx(lg).toFixed(1)},${yPx(Y_MAX).toFixed(1)}`);
          continue;
        }
        pts.push(`${xPx(lg).toFixed(1)},${yPx(ly).toFixed(1)}`);
      }
      return { s, d: pts.length ? `M${pts.join('L')}` : '' };
    });
  }, [ps, losses, sigma]);

  const readout = useMemo(() => {
    if (hoverLg === null) return null;
    const b0 = 10 ** hoverLg;
    return SERIES.map((s) => {
      const att = attLimitKm(s, b0, ps, losses);
      const disp = b0lKm(s, sigma) / b0;
      return { s, L: Math.min(att, disp), limit: att < disp ? 'tłumienie' : 'dyspersja' };
    });
  }, [hoverLg, ps, losses, sigma]);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const lg = X_MIN + ((x - PAD.left) / (W - PAD.left - PAD.right)) * (X_MAX - X_MIN);
    setHoverLg(Math.min(X_MAX, Math.max(X_MIN, lg)));
  };
  const onKeyDown = makeChartKeyHandler(X_MIN, X_MAX, hoverLg ?? (X_MIN + X_MAX) / 2, setHoverLg);

  const xTicks = [5, 6, 7, 8, 9, 10];
  const xLabels: Record<number, string> = { 5: '0,1', 6: '1', 7: '10', 8: '100', 9: '1000', 10: '10 000' };
  const yTicks = [0, 1, 2, 3];

  return (
    <VizCard
      id="zasieg"
      title="Zasięg łącza a przepływność"
      source="Moduł 2, rozdz. 4.1–4.3, rys. 9–11"
      isNew2027
      intro={<>Każda krzywa to mniejsze z dwóch ograniczeń: <b className="text-txt">tłumienia</b> (zasięg maleje logarytmicznie z B₀) i <b className="text-txt">dyspersji</b> (zasięg ∝ 1/B₀). Najedź na wykres, żeby odczytać wartości.</>}
    >
      <VizControls>
        <VizSlider label={<>Moc nadajnika P<sub>S</sub></>} value={ps} min={-10} max={10} step={1} onChange={setPs} display={`${ps} dBm`} />
        <VizSlider label={<>Straty P<sub>C</sub> + margines P<sub>m</sub></>} value={losses} min={0} max={12} step={1} onChange={setLosses} display={`${losses} dB`} />
        <VizSlider label={<>Szerokość widmowa σ<sub>λ</sub></>} value={sigma} min={0.05} max={3} step={0.05} onChange={setSigma} display={`${sigma.toLocaleString('pl-PL')} nm`} />
      </VizControls>

      <VizLegend items={SERIES.map((s) => ({ name: s.name, color: s.color }))} />


      <VizFigure>
        <svg
          viewBox={`0 0 ${W} ${HGT}`}
          className="w-full min-w-[640px] h-auto select-none touch-pan-y"
          role="img"
          aria-label="Wykres zasięgu łącza w kilometrach w funkcji przepływności dla czterech typów światłowodów"
          tabIndex={0}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onKeyDown={onKeyDown}
          onFocus={() => setHoverLg((v) => v ?? (X_MIN + X_MAX) / 2)}
        >
          {yTicks.map((t) => (
            <g key={`y${t}`}>
              <line x1={PAD.left} x2={W - PAD.right} y1={yPx(t)} y2={yPx(t)} stroke={VIZ_AXIS.grid} strokeWidth={1} />
              <text x={PAD.left - 8} y={yPx(t) + 4} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
                {['1', '10', '100', '1000'][t]}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={`x${t}`} x={xPx(t)} y={HGT - PAD.bottom + 18} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
              {xLabels[t]}
            </text>
          ))}
          <text x={(W + PAD.left) / 2} y={HGT - 6} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>
            Prędkość transmisji B₀ [Mb/s]
          </text>
          <text x={14} y={(HGT - PAD.bottom + PAD.top) / 2} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text} transform={`rotate(-90 14 ${(HGT - PAD.bottom + PAD.top) / 2})`}>
            Długość łącza [km]
          </text>

          {curves.map(({ s, d }) => (
            <path key={s.id} d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" />
          ))}

          {hoverLg !== null && readout && (
            <g pointerEvents="none">
              <line x1={xPx(hoverLg)} x2={xPx(hoverLg)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              {readout.map(({ s, L }) => {
                const ly = Math.log10(L);
                if (!(ly >= Y_MIN && ly <= Y_MAX)) return null;
                return <circle key={s.id} cx={xPx(hoverLg)} cy={yPx(ly)} r={4.5} fill={s.color} stroke={VIZ_AXIS.surface} strokeWidth={2} />;
              })}
            </g>
          )}
        </svg>
      </VizFigure>

      {readout && hoverLg !== null && (
        <VizReadout
          head={[`B₀ = ${fmtRate(10 ** hoverLg)}`, 'Maks. zasięg', 'Ogranicza']}
          rows={readout.map(({ s, L, limit }) => [
            <><span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ background: s.color }} />{s.name}</>,
            <span className="font-mono">{fmtKm(L)}</span>,
            limit,
          ])}
        />
      )}

      <VizNote>
        Założenia jak w module: czułość 300 fotonów/bit (870 i 1300 nm) i 1000 fotonów/bit (1550 nm), α = 2,5 / 0,35 / 0,2 dB/km,
        n₁ = 1,46, n₂ = 1,44, kryterium σ<sub>τ</sub> ≤ 1/(4B₀). Wartości poglądowe, nie dane katalogowe.
      </VizNote>
    </VizCard>
  );
}
