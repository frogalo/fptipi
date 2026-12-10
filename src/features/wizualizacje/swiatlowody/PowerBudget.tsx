import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { Axes, C_LIGHT, F, type Frame, H_PLANCK, fmt, fmtRate, pathOf, scale, usePointerX } from './common';

/**
 * Budżet mocy łącza światłowodowego (rozdz. 4.5, wzory 4.5.1–4.5.2, rys. 4.10, tab. 4.1, Zadanie 4.6.5).
 *  P_S − P_C − α_SMF·L_SMF − α_DCF·L_DCF ≥ P_R + P_m           (4.5.1)
 *  P_R[dBm] = 10·log(n0·h·f·B0 / 10⁻³)                         (4.5.2)
 */

const A_CONN = 0.5; // dB na złącze (Zadanie 4.6.5)
const A_SPLICE = 0.1; // dB na spaw
const SPLICE_EVERY = 10; // km
const D_SMF = 16; // ps/(nm·km)
const D_DCF = -38;
const ALPHA_DCF = 0.235; // dB/km
const A_BRAGG = 1; // dB — siatka Bragga + cyrkulator
const LAMBDA_NM = 1550;

const RECEIVERS = [
  { value: '10', label: 'idealny · 10', n0: 10 },
  { value: '125', label: 'APD Si · 125', n0: 125 },
  { value: '215', label: 'EDFA + PIN InGaAs · 215', n0: 215 },
  { value: '500', label: 'APD InGaAs · 500', n0: 500 },
  { value: '6000', label: 'PIN · 6000', n0: 6000 },
] as const;
type Rx = (typeof RECEIVERS)[number]['value'];

type Comp = 'none' | 'bragg' | 'dcf';

const FRAME: Frame = { W: 640, H: 340, pad: { top: 16, right: 16, bottom: 44, left: 56 } };

function splices(lSmf: number) {
  return Math.max(0, Math.ceil(lSmf / SPLICE_EVERY) - 1);
}

function totalLoss(lSmf: number, alpha: number, comp: Comp) {
  const lDcf = comp === 'dcf' ? (-lSmf * D_SMF) / D_DCF : 0;
  return 2 * A_CONN + splices(lSmf) * A_SPLICE + alpha * lSmf + (comp === 'bragg' ? A_BRAGG : 0) + ALPHA_DCF * lDcf;
}

export default function PowerBudget() {
  const [ps, setPs] = useState(6);
  const [lSmf, setLSmf] = useState(150);
  const [alpha, setAlpha] = useState(0.2);
  const [pm, setPm] = useState(3);
  const [comp, setComp] = useState<Comp>('bragg');
  const [rx, setRx] = useState<Rx>('500');
  const [lgB, setLgB] = useState(Math.log10(2.5e9));

  const B0 = 10 ** lgB;
  const n0 = RECEIVERS.find((r) => r.value === rx)!.n0;
  const f = C_LIGHT / (LAMBDA_NM * 1e-9);
  const pr = 10 * Math.log10((n0 * H_PLANCK * f * B0) / 1e-3);
  const lDcf = comp === 'dcf' ? (-lSmf * D_SMF) / D_DCF : 0;
  const loss = totalLoss(lSmf, alpha, comp);
  const pRx = ps - loss;
  const margin = pRx - (pr + pm);
  const psMin = pr + pm + loss;

  // maksymalna długość SMF spełniająca (4.5.1) — bisekcja (straty rosną z L)
  const lMax = useMemo(() => {
    const ok = (l: number) => ps - totalLoss(l, alpha, comp) >= pr + pm;
    if (!ok(0.001)) return 0;
    let lo = 0.001;
    let hi = 2000;
    if (ok(hi)) return hi;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (ok(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  }, [ps, alpha, comp, pr, pm]);

  // profil mocy P(z)
  const profile = useMemo(() => {
    const pts: [number, number][] = [];
    let p = ps;
    pts.push([0, p]);
    p -= A_CONN;
    pts.push([0, p]);
    for (let k = 1; k <= splices(lSmf); k++) {
      const z = k * SPLICE_EVERY;
      p -= alpha * SPLICE_EVERY;
      pts.push([z, p]);
      p -= A_SPLICE;
      pts.push([z, p]);
    }
    const zLast = splices(lSmf) * SPLICE_EVERY;
    p -= alpha * (lSmf - zLast);
    pts.push([lSmf, p]);
    if (comp === 'bragg') {
      p -= A_BRAGG;
      pts.push([lSmf, p]);
    }
    if (comp === 'dcf') {
      p -= ALPHA_DCF * lDcf;
      pts.push([lSmf + lDcf, p]);
    }
    p -= A_CONN;
    pts.push([lSmf + lDcf, p]);
    return pts;
  }, [ps, lSmf, alpha, comp, lDcf]);

  const xMax = lSmf + lDcf;
  const yMax = Math.ceil((ps + 3) / 10) * 10;
  const yMin = Math.floor((Math.min(pr, pRx) - 5) / 10) * 10;
  const xPx = scale(0, xMax, FRAME.pad.left, FRAME.W - FRAME.pad.right);
  const yPx = scale(yMin, yMax, FRAME.H - FRAME.pad.bottom, FRAME.pad.top);
  const { hover, handlers } = usePointerX(FRAME, 0, xMax);

  const powerAt = (z: number) => {
    // ostatni punkt profilu o współrzędnej ≤ z, z interpolacją na odcinkach włókna
    for (let i = profile.length - 1; i > 0; i--) {
      const [z0, p0] = profile[i - 1];
      const [z1, p1] = profile[i];
      if (z >= z0 && z <= z1 && z1 > z0) return p0 + ((z - z0) / (z1 - z0)) * (p1 - p0);
    }
    return profile[profile.length - 1][1];
  };

  const step = xMax > 200 ? 50 : xMax > 80 ? 25 : xMax > 30 ? 10 : 5;
  const xTicks = Array.from({ length: Math.floor(xMax / step) + 1 }, (_, i) => ({ px: xPx(i * step), label: String(i * step) }));
  const yTicks: { px: number; label: string }[] = [];
  for (let v = yMin; v <= yMax; v += 10) yTicks.push({ px: yPx(v), label: String(v).replace('-', '−') });

  const path = pathOf(profile.map(([z, p]) => [xPx(z), yPx(p)]));
  const fmtDb = (v: number, d = 1) => fmt(v, d).replace('-', '−');

  return (
    <VizCard
      id="budzet"
      title="Budżet mocy łącza: moc w funkcji odległości"
      source="Podręcznik, rozdz. 4.5, wzory (4.5.1)–(4.5.2), rys. 4.10, tab. 4.1"
      intro={
        <>
          Moc maleje liniowo (w dB) z tłumieniem włókna <F>α·L</F> i skokowo na złączach i spawach (<F>P<sub>C</sub></F>). Łącze działa, gdy{' '}
          <F>P<sub>S</sub> − P<sub>C</sub> − α<sub>SMF</sub>L<sub>SMF</sub> − α<sub>DCF</sub>L<sub>DCF</sub> ≥ P<sub>R</sub> + P<sub>m</sub></F>, a czułość odbiornika wynika z liczby
          fotonów na bit: <F>P<sub>R</sub>[dBm] = 10·log(n₀·h·f·B₀ / 10⁻³)</F>.
        </>
      }
    >
      <div className="flex flex-col gap-2 mb-3 text-[15px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">Kompensacja dyspersji:</span>
          <VizToggle<Comp>
            label="Kompensacja dyspersji"
            value={comp}
            onChange={setComp}
            options={[
              { value: 'none', label: 'brak' },
              { value: 'bragg', label: 'siatka Bragga (1 dB)' },
              { value: 'dcf', label: 'DCF (−38; 0,235 dB/km)' },
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted">Odbiornik (tab. 4.1, fotony/bit):</span>
          <VizToggle<Rx> label="Odbiornik" value={rx} onChange={setRx} options={RECEIVERS.map((r) => ({ value: r.value, label: r.label }))} />
        </div>
      </div>
      <VizControls>
        <VizSlider label={<>Moc nadajnika P<sub>S</sub></>} value={ps} min={-10} max={20} step={0.5} onChange={setPs} display={`${fmtDb(ps)} dBm`} />
        <VizSlider label={<>Długość SMF L<sub>SMF</sub></>} value={lSmf} min={5} max={250} step={1} onChange={setLSmf} display={`${lSmf} km`} />
        <VizSlider label={<>Tłumienność SMF α<sub>SMF</sub></>} value={alpha} min={0.15} max={1} step={0.01} onChange={setAlpha} display={`${fmt(alpha, 2)} dB/km`} />
        <VizSlider label={<>Margines P<sub>m</sub></>} value={pm} min={3} max={6} step={0.5} onChange={setPm} display={`${fmt(pm, 1)} dB`} />
        <VizSlider label={<>Przepływność B₀</>} value={lgB} min={6} max={10} step={0.05} onChange={setLgB} display={fmtRate(B0)} />
      </VizControls>

      <VizLegend
        items={[
          { name: 'moc w łączu P(z)', color: VIZ_COLORS[0] },
          { name: <>P<sub>R</sub> + P<sub>m</sub></>, color: VIZ_COLORS[1], dashed: true },
          { name: <>czułość odbiornika P<sub>R</sub></>, color: VIZ_COLORS[2], dashed: true },
        ]}
      />

      <VizFigure caption={`Jak rys. 4.10: złącza ${fmt(A_CONN, 1)} dB na początku i końcu, spawy ${fmt(A_SPLICE, 1)} dB co ${SPLICE_EVERY} km${comp === 'dcf' ? `, potem ${fmt(lDcf, 1)} km DCF` : ''}. λ = ${LAMBDA_NM} nm.`}>
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Moc optyczna w łączu w funkcji odległości" {...handlers}>
          <rect x={FRAME.pad.left} y={yPx(pr + pm)} width={FRAME.W - FRAME.pad.left - FRAME.pad.right} height={Math.max(0, yPx(yMin) - yPx(pr + pm))} fill={VIZ_AXIS.grid} fillOpacity={0.35} />
          <Axes frame={FRAME} xTicks={xTicks} yTicks={yTicks} xLabel="Odległość od nadajnika [km]" yLabel="Moc [dBm]" />
          <line x1={FRAME.pad.left} x2={FRAME.W - FRAME.pad.right} y1={yPx(pr + pm)} y2={yPx(pr + pm)} stroke={VIZ_COLORS[1]} strokeWidth={2} strokeDasharray="6 4" />
          <line x1={FRAME.pad.left} x2={FRAME.W - FRAME.pad.right} y1={yPx(pr)} y2={yPx(pr)} stroke={VIZ_COLORS[2]} strokeWidth={2} strokeDasharray="6 4" />
          <path d={path} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} strokeLinejoin="round" />
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={xPx(hover)} x2={xPx(hover)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              <circle cx={xPx(hover)} cy={yPx(powerAt(hover))} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
              <text x={Math.min(xPx(hover) + 8, FRAME.W - 160)} y={FRAME.pad.top + 14} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
                z = {fmt(hover, 1)} km · {fmtDb(powerAt(hover), 2)} dBm
              </text>
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={['Wielkość', 'Wartość']}
        rows={[
          [<>Czułość odbiornika P<sub>R</sub> (n₀ = {n0}, B₀ = {fmtRate(B0)})</>, <span className="font-mono">{fmtDb(pr, 2)} dBm</span>],
          [<>Straty całkowite (złącza, spawy ×{splices(lSmf)}, włókno{comp === 'bragg' ? ', siatka' : comp === 'dcf' ? ', DCF' : ''})</>, <span className="font-mono">{fmt(loss, 2)} dB</span>],
          [<>Moc na wejściu odbiornika</>, <span className="font-mono">{fmtDb(pRx, 2)} dBm</span>],
          [<>Zapas ponad P<sub>R</sub> + P<sub>m</sub></>, <span className={`font-mono ${margin >= 0 ? '' : 'text-red'}`}>{fmtDb(margin, 2)} dB — {margin >= 0 ? 'warunek (4.5.1) spełniony' : 'łącze nie działa'}</span>],
          [<>Minimalna moc nadajnika dla tej długości</>, <span className="font-mono">{fmtDb(psMin, 2)} dBm ({fmt(10 ** (psMin / 10), psMin < 0 ? 3 : 1)} mW)</span>],
          [<>Maksymalna długość SMF przy tym P<sub>S</sub></>, <span className="font-mono">{fmt(lMax, 1)} km</span>],
        ]}
      />
      <VizNote>
        Dane jak w Zadaniu 4.6.5: A<sub>c</sub> = 0,5 dB, A<sub>s</sub> = 0,1 dB co 10 km, D<sub>SMF</sub> = 16 ps/(nm·km), DCF D = −38 ps/(nm·km), α = 0,235 dB/km.
        Założenia wizualizacji: dwa złącza (nadajnik i odbiornik), spawy tylko między odcinkami 10 km, λ = 1550 nm (f ≈ 193,5 THz), h = 6,626·10⁻³⁴ J·s.
        Im większa przepływność B₀, tym wyższa (gorsza) czułość P<sub>R</sub> i krótszy zasięg (rys. 4.11).
      </VizNote>
    </VizCard>
  );
}
