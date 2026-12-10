import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizNote, VizReadout, VizSlider } from '../ui';
import { Axes, F, type Frame, fmt, fmtTime, pathOf, scale, usePointerX } from './common';

/**
 * Kompensacja dyspersji światłowodem DCF — budżet dyspersji (rozdz. 4.4, wzory 4.4.1–4.4.2, Zadanie 4.6.5).
 *  L_DCF = −L_SMF·D_SMF / D_DCF     (4.4.1)
 *  D = −L_SMF·D_SMF [ps/nm]          (4.4.2) — wartość dla modułu DCM / siatki Bragga
 * Dyspersja skumulowana wzdłuż toru: D_acc(z) = D_SMF·z (w SMF), potem maleje z nachyleniem D_DCF.
 */

const FRAME: Frame = { W: 640, H: 320, pad: { top: 16, right: 16, bottom: 44, left: 60 } };

export default function DispersionCompensation() {
  const [lSmf, setLSmf] = useState(150);
  const [dSmf, setDSmf] = useState(16);
  const [dDcf, setDDcf] = useState(-38);
  const [aDcf, setADcf] = useState(0.235);
  const [pct, setPct] = useState(100);
  const [sigmaL, setSigmaL] = useState(0.1);

  const lDcfReq = (-lSmf * dSmf) / dDcf;
  const lDcf = (lDcfReq * pct) / 100;
  const total = lSmf + lDcf;
  const accEnd = lSmf * dSmf;
  const residual = accEnd + lDcf * dDcf;
  const moduleD = -lSmf * dSmf;

  const xMax = Math.max(total, 1);
  const yMax = Math.max(accEnd, 1) * 1.1;
  const yMin = Math.min(0, residual) - yMax * 0.08;
  const xPx = scale(0, xMax, FRAME.pad.left, FRAME.W - FRAME.pad.right);
  const yPx = scale(yMin, yMax, FRAME.H - FRAME.pad.bottom, FRAME.pad.top);
  const { hover, handlers } = usePointerX(FRAME, 0, xMax);

  const accAt = (z: number) => (z <= lSmf ? dSmf * z : accEnd + dDcf * (z - lSmf));
  const path = useMemo(() => pathOf([[xPx(0), yPx(0)], [xPx(lSmf), yPx(accEnd)], [xPx(total), yPx(residual)]]), [xPx, yPx, lSmf, accEnd, total, residual]);

  const step = xMax > 200 ? 50 : xMax > 100 ? 25 : xMax > 40 ? 10 : 5;
  const xTicks = Array.from({ length: Math.floor(xMax / step) + 1 }, (_, i) => ({ px: xPx(i * step), label: String(i * step) }));
  const yStepRaw = (yMax - yMin) / 5;
  const mag = 10 ** Math.floor(Math.log10(yStepRaw));
  const yStep = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= yStepRaw) ?? yStepRaw;
  const yTicks: { px: number; label: string }[] = [];
  for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax; v += yStep) yTicks.push({ px: yPx(v), label: fmt(v, 0).replace('-', '−') });

  const hz = hover ?? null;

  return (
    <VizCard
      id="kompensacja"
      title="Kompensacja dyspersji — budżet dyspersji"
      source="Podręcznik, rozdz. 4.4, wzory (4.4.1)–(4.4.2), Zadanie 4.6.5"
      intro={
        <>
          W SMF dyspersja kumuluje się z nachyleniem <F>D<sub>SMF</sub> &gt; 0</F>; dołączony światłowód kompensujący o ujemnym <F>D<sub>DCF</sub></F> „cofa” ją do zera.
          Potrzebna długość: <F>L<sub>DCF</sub> = −L<sub>SMF</sub>·D<sub>SMF</sub>/D<sub>DCF</sub></F>; dla modułu DCM lub siatki Bragga liczy się{' '}
          <F>D = −L<sub>SMF</sub>·D<sub>SMF</sub></F> [ps/nm]. Ceną jest duże tłumienie DCF.
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Długość SMF L<sub>SMF</sub></>} value={lSmf} min={10} max={200} step={1} onChange={setLSmf} display={`${lSmf} km`} />
        <VizSlider label={<>Dyspersja SMF D<sub>SMF</sub></>} value={dSmf} min={1} max={20} step={0.5} onChange={setDSmf} display={`${fmt(dSmf, 1)} ps/(nm·km)`} />
        <VizSlider label={<>Dyspersja DCF D<sub>DCF</sub></>} value={dDcf} min={-150} max={-20} step={1} onChange={setDDcf} display={`${String(dDcf).replace('-', '−')} ps/(nm·km)`} />
        <VizSlider label={<>Tłumienność DCF α<sub>DCF</sub></>} value={aDcf} min={0.2} max={0.7} step={0.005} onChange={setADcf} display={`${fmt(aDcf, 3)} dB/km`} />
        <VizSlider label="Zastosowana długość DCF" value={pct} min={0} max={150} step={1} onChange={setPct} display={`${pct}% wymaganej`} />
        <VizSlider label={<>Szerokość widmowa σ<sub>λ</sub></>} value={sigmaL} min={0.01} max={1} step={0.01} onChange={setSigmaL} display={`${fmt(sigmaL, 2)} nm`} />
      </VizControls>

      <VizFigure caption="Lewa część toru: SMF (dyspersja rośnie), prawa (zacieniona): DCF (dyspersja maleje). Najedź, aby odczytać dyspersję skumulowaną.">
        <svg viewBox={`0 0 ${FRAME.W} ${FRAME.H}`} className="w-full min-w-[640px] h-auto select-none touch-pan-y" role="img" aria-label="Dyspersja skumulowana wzdłuż toru SMF i DCF" {...handlers}>
          {lDcf > 0 && (
            <rect x={xPx(lSmf)} y={FRAME.pad.top} width={xPx(total) - xPx(lSmf)} height={FRAME.H - FRAME.pad.top - FRAME.pad.bottom} fill={VIZ_AXIS.grid} fillOpacity={0.45} />
          )}
          <Axes frame={FRAME} xTicks={xTicks} yTicks={yTicks} xLabel="Odległość od nadajnika z [km]" yLabel="Dyspersja skumulowana [ps/nm]" />
          <line x1={FRAME.pad.left} x2={FRAME.W - FRAME.pad.right} y1={yPx(0)} y2={yPx(0)} stroke={VIZ_AXIS.text} />
          <text x={xPx(lSmf / 2)} y={FRAME.H - FRAME.pad.bottom - 8} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong}>SMF</text>
          {lDcf > 0 && (
            <text x={(xPx(lSmf) + xPx(total)) / 2} y={FRAME.H - FRAME.pad.bottom - 8} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong}>DCF</text>
          )}
          <path d={path} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} strokeLinejoin="round" />
          {hz !== null && (
            <g pointerEvents="none">
              <line x1={xPx(hz)} x2={xPx(hz)} y1={FRAME.pad.top} y2={FRAME.H - FRAME.pad.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
              <circle cx={xPx(hz)} cy={yPx(accAt(hz))} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
              <text x={Math.min(xPx(hz) + 8, FRAME.W - 150)} y={FRAME.pad.top + 14} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
                z = {fmt(hz, 1)} km · {fmt(accAt(hz), 0).replace('-', '−')} ps/nm
              </text>
            </g>
          )}
        </svg>
      </VizFigure>

      <VizReadout
        head={['Wielkość', 'Wartość']}
        rows={[
          [<>Wymagana długość L<sub>DCF</sub> = −L<sub>SMF</sub>·D<sub>SMF</sub>/D<sub>DCF</sub></>, <span className="font-mono">{fmt(lDcfReq, 2)} km</span>],
          [<>Parametr modułu DCM / siatki Bragga D = −L<sub>SMF</sub>·D<sub>SMF</sub></>, <span className="font-mono">{fmt(moduleD, 0).replace('-', '−')} ps/nm</span>],
          [<>Tłumienie zastosowanego DCF α<sub>DCF</sub>·L<sub>DCF</sub></>, <span className="font-mono">{fmt(aDcf * lDcf, 2)} dB</span>],
          [<>Dyspersja resztkowa na końcu toru</>, <span className="font-mono">{fmt(residual, 0).replace('-', '−')} ps/nm</span>],
          [<>Poszerzenie impulsu bez kompensacji / z kompensacją</>, <span className="font-mono">{fmtTime(Math.abs(accEnd) * sigmaL * 1e-12)} / {fmtTime(Math.abs(residual) * sigmaL * 1e-12)}</span>],
        ]}
      />
      <VizNote>
        Domyślne dane jak w Zadaniu 4.6.5 (wariant DCF): 150 km SMF, D<sub>SMF</sub> = 16, D<sub>DCF</sub> = −38 ps/(nm·km), α<sub>DCF</sub> = 0,235 dB/km →
        L<sub>DCF</sub> ≈ 63,16 km i dodatkowe ≈ 14,84 dB strat. Zamiast DCF można użyć włókna o niskim |D| (2,5–6 ps/(nm·km)) albo modułu DCM dobranego tak,
        by niedokompensowanie było jak najmniejsze.
      </VizNote>
    </VizCard>
  );
}
