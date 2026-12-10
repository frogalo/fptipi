import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle, makeChartKeyHandler } from '../ui';
import { ChartFrame, K_EV, clamp, fmt, fmtFixed, fmtSci, pathFrom, pow10Label, svgPointerX } from './common';

/**
 * Złącze p–n: model pasmowy pod polaryzacją i charakterystyka prądowo-napięciowa — podręcznik, rozdz. 6.6, rys. 6.7 i 6.8.
 * Kształt charakterystyki: równanie diody Shockleya I = I_s(e^{U/U_T} − 1), U_T = kT/e (podręcznik pokazuje tylko wykres, bez wzoru).
 * Założenia: krzem, E_g = 1,1 eV, napięcie dyfuzyjne U_D = 0,75 V, I_s = 10⁻¹⁴ A, T = 300 K.
 */

const EG = 1.1;
const UD = 0.75;
const IS = 1e-14;
const T = 300;
const UT = K_EV * T; // [V]
const U_MIN = -2;
const U_MAX = 0.7;

/** Prąd diody [A]. */
export const diodeI = (u: number) => IS * (Math.exp(u / UT) - 1);

// ---------- wykres pasmowy ----------
const BW = 640;
const BH = 250;
const EV_PX = 50; // px na 1 eV
const X0 = 40;
const X1 = BW - 40;
const xMid = (X0 + X1) / 2;
const W0 = 150; // szerokość warstwy zaporowej w równowadze [px]

function step(x: number, w: number) {
  const a = xMid - w / 2;
  const b = xMid + w / 2;
  if (x <= a) return 0;
  if (x >= b) return 1;
  if (x <= xMid) return 2 * ((x - a) / w) ** 2;
  return 1 - 2 * ((b - x) / w) ** 2;
}

// ---------- wykres I(U) ----------
const W = 640;
const HGT = 300;
const PAD = { top: 16, right: 16, bottom: 44, left: 60 };
const I_LIN_MIN = -1; // mA
const I_LIN_MAX = 10;
const LG_MIN = -16;
const LG_MAX = -1;
const xPx = (u: number) => PAD.left + ((u - U_MIN) / (U_MAX - U_MIN)) * (W - PAD.left - PAD.right);

type Scale = 'lin' | 'log';

export default function PnJunction() {
  const [u, setU] = useState(0);
  const [scale, setScale] = useState<Scale>('lin');

  const yPx = (iA: number) => {
    const span = HGT - PAD.top - PAD.bottom;
    if (scale === 'lin') {
      const mA = clamp(iA * 1e3, I_LIN_MIN, I_LIN_MAX + 0.5);
      return HGT - PAD.bottom - ((mA - I_LIN_MIN) / (I_LIN_MAX - I_LIN_MIN)) * span;
    }
    const lg = clamp(Math.log10(Math.max(Math.abs(iA), 1e-30)), LG_MIN, LG_MAX + 0.3);
    return HGT - PAD.bottom - ((lg - LG_MIN) / (LG_MAX - LG_MIN)) * span;
  };

  const ivPts: [number, number][] = [];
  for (let v = U_MIN; v <= U_MAX + 1e-9; v += 0.0025) {
    const i = diodeI(v);
    if (scale === 'lin' && i * 1e3 > I_LIN_MAX + 0.5) break;
    // na osi log |I| → 0 przy U = 0 (przerwa w krzywej)
    ivPts.push(scale === 'log' && Math.abs(v) < 0.003 ? [NaN, NaN] : [xPx(v), yPx(i)]);
  }
  const ivPath = pathFrom(ivPts);

  const barrier = UD - u; // [V]
  const w = W0 * Math.sqrt(Math.max(barrier, 0.02) / UD);
  const I = diodeI(u);

  // pasma: E rośnie w górę; n po lewej (jak rys. 6.7), p po prawej, pasma w p wyżej o e(U_D − U)
  // Obszar p zakotwiczony u góry; obszar n „opada” o e(U_D − U).
  const ecP = 24;
  const ecN = ecP + barrier * EV_PX;
  const yEc = (x: number) => ecN - barrier * EV_PX * step(x, w);
  const ecPts: [number, number][] = [];
  const evPts: [number, number][] = [];
  for (let x = X0; x <= X1; x += 2) {
    ecPts.push([x, yEc(x)]);
    evPts.push([x, yEc(x) + EG * EV_PX]);
  }
  // W równowadze E_c − E_F (n) = E_F − E_v (p) = (E_g − eU_D)/2; pod napięciem E_Fn − E_Fp = eU.
  const delta = (EG - UD) / 2;
  const yFn = ecN + delta * EV_PX;
  const yFp = ecP + (EG - delta) * EV_PX;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const x = svgPointerX(e, W);
    const v = U_MIN + ((x - PAD.left) / (W - PAD.left - PAD.right)) * (U_MAX - U_MIN);
    setU(Math.round(clamp(v, U_MIN, U_MAX) * 100) / 100);
  };
  const onKeyDown = makeChartKeyHandler(U_MIN, U_MAX, u, setU, { step: 0.05, round: (v) => Math.round(v * 100) / 100 });

  const xTicks = [-2, -1.5, -1, -0.5, 0, 0.5].map((v) => ({ px: xPx(v), label: fmt(v, 1) }));
  const yTicks =
    scale === 'lin'
      ? [0, 2, 4, 6, 8, 10].map((v) => ({ px: yPx(v / 1e3), label: fmt(v, 0) }))
      : [-16, -13, -10, -7, -4, -1].map((v) => ({ px: yPx(10 ** v), label: pow10Label(v) }));

  const regime = u < -0.005 ? 'zaporowy' : u > 0.005 ? 'przewodzenia' : 'równowaga (U = 0)';
  const color = u < -0.005 ? VIZ_COLORS[1] : VIZ_COLORS[0];

  return (
    <VizCard
      id="zlacze"
      title="Złącze p–n: bariera potencjału i charakterystyka I(U)"
      source="Podręcznik, rozdz. 6.6, rys. 6.7 i 6.8"
      intro={
        <>
          Dyfuzja elektronów z n do p i dziur z p do n tworzy <b className="text-txt">warstwę zaporową</b> i barierę potencjału (napięcie dyfuzyjne U<sub>D</sub>).
          Polaryzacja <b className="text-txt">zaporowa</b> (U &lt; 0) podwyższa barierę i poszerza warstwę — płynie tylko słaby, stały prąd unoszenia nośników
          mniejszościowych. Polaryzacja <b className="text-txt">przewodzenia</b> (U &gt; 0) obniża barierę i zwęża warstwę — prąd dyfuzji nośników większościowych
          rośnie wykładniczo. Najedź na charakterystykę, by zmienić U.
        </>
      }
    >
      <VizControls>
        <VizSlider label="Napięcie U (plus na p)" value={u} min={U_MIN} max={U_MAX} step={0.01} onChange={setU} display={`${fmtFixed(u, 2)} V`} />
        <div className="flex flex-col gap-1">
          <span>Oś prądu</span>
          <VizToggle
            label="Skala prądu"
            value={scale}
            onChange={setScale}
            options={[
              { value: 'lin', label: 'liniowa [mA]' },
              { value: 'log', label: 'log |I| [A]' },
            ]}
          />
        </div>
      </VizControls>

      <VizLegend
        items={[
          { name: <>E<sub>c</sub>, E<sub>v</sub> — krawędzie pasm</>, color: VIZ_AXIS.strong },
          { name: <>quasi-poziomy Fermiego E<sub>Fn</sub>, E<sub>Fp</sub></>, color: VIZ_COLORS[2], dashed: true },
          { name: 'warstwa zaporowa', color: VIZ_COLORS[3] },
        ]}
      />
      <VizFigure caption={<>Bariera dla elektronów: e(U<sub>D</sub> − U) = {fmtFixed(barrier, 2)} eV; szerokość warstwy zaporowej ∝ √(U<sub>D</sub> − U).</>}>
        <svg viewBox={`0 0 ${BW} ${BH}`} className="w-full min-w-[640px] h-auto select-none" role="img" aria-label={`Model pasmowy złącza p–n przy napięciu ${fmtFixed(u, 2)} V, bariera ${fmtFixed(barrier, 2)} eV`}>
          <rect x={xMid - w / 2} y={10} width={w} height={BH - 40} fill={VIZ_COLORS[3]} fillOpacity={0.14} stroke={VIZ_COLORS[3]} strokeWidth={1} strokeDasharray="4 3" />
          <text x={xMid} y={BH - 14} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.text}>
            warstwa zaporowa
          </text>
          <text x={X0 + 6} y={BH - 14} fontSize={14} fill={VIZ_AXIS.strong} fontWeight={600}>n</text>
          <text x={X1 - 6} y={BH - 14} textAnchor="end" fontSize={14} fill={VIZ_AXIS.strong} fontWeight={600}>p</text>
          <path d={pathFrom(ecPts)} fill="none" stroke={VIZ_AXIS.strong} strokeWidth={2} />
          <path d={pathFrom(evPts)} fill="none" stroke={VIZ_AXIS.strong} strokeWidth={2} />
          <line x1={X0} x2={xMid - w / 2} y1={yFn} y2={yFn} stroke={VIZ_COLORS[2]} strokeWidth={2} strokeDasharray="6 4" />
          <line x1={xMid + w / 2} x2={X1} y1={yFp} y2={yFp} stroke={VIZ_COLORS[2]} strokeWidth={2} strokeDasharray="6 4" />
          <text x={X0} y={ecN + 16} fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
            E<tspan baselineShift="sub" fontSize={9}>c</tspan>
          </text>
          <text x={X0} y={ecN + EG * EV_PX - 6} fontSize={12} fill={VIZ_AXIS.text} fontFamily="monospace">
            E<tspan baselineShift="sub" fontSize={9}>v</tspan>
          </text>
          {/* elektrony (nośniki większościowe) nad E_c w obszarze n, dziury pod E_v w obszarze p */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={`e${i}`} cx={X0 + 40 + i * 22} cy={ecN - 7} r={4} fill={VIZ_COLORS[0]} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={`h${i}`} cx={X1 - 30 - i * 22} cy={ecP + EG * EV_PX + 7} r={4} fill={VIZ_AXIS.surface} stroke={VIZ_COLORS[1]} strokeWidth={2} />
          ))}
          <line x1={xMid + w / 2 + 14} x2={xMid + w / 2 + 14} y1={ecN} y2={ecP} stroke={VIZ_AXIS.text} strokeWidth={1} />
          <line x1={xMid + w / 2 + 8} x2={X1} y1={ecN} y2={ecN} stroke={VIZ_AXIS.text} strokeWidth={1} strokeDasharray="2 3" />
          <text x={xMid + w / 2 + 20} y={(ecN + ecP) / 2 + 4} fontSize={12} fill={VIZ_AXIS.strong} fontFamily="monospace">
            e(U<tspan baselineShift="sub" fontSize={9}>D</tspan> − U)
          </text>
        </svg>
      </VizFigure>

      <div className="mt-4" />
      <VizLegend items={[{ name: <>I = I<sub>s</sub>(e<sup>U/U<sub>T</sub></sup> − 1)</>, color: VIZ_COLORS[0] }]} />
      <VizFigure>
        <svg
          viewBox={`0 0 ${W} ${HGT}`}
          className="w-full min-w-[640px] h-auto select-none touch-pan-y"
          role="img"
          aria-label="Charakterystyka prądowo-napięciowa diody"
          tabIndex={0}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onKeyDown={onKeyDown}
        >
          <ChartFrame W={W} H={HGT} pad={PAD} xTicks={xTicks} yTicks={yTicks} xLabel="Napięcie U [V]" yLabel={scale === 'lin' ? 'Prąd I [mA]' : '|I| [A]'} />
          <line x1={xPx(0)} x2={xPx(0)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeWidth={1} />
          <path d={ivPath} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} />
          <g pointerEvents="none">
            <line x1={xPx(u)} x2={xPx(u)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
            {!(scale === 'log' && Math.abs(u) < 0.003) && <circle cx={xPx(u)} cy={yPx(I)} r={5} fill={color} stroke={VIZ_AXIS.surface} strokeWidth={2} />}
          </g>
        </svg>
      </VizFigure>

      <VizReadout
        head={['U', 'Kierunek', 'I', <>Bariera e(U<sub>D</sub> − U)</>, 'Szer. warstwy zap.']}
        rows={[
          [
            <span className="font-mono">{fmtFixed(u, 2)} V</span>,
            regime,
            <span className="font-mono">{Math.abs(I) >= 1e-6 ? `${fmt(I * 1e3, 3)} mA` : `${fmtSci(I, 2)} A`}</span>,
            <span className="font-mono">{fmtFixed(barrier, 2)} eV</span>,
            <span className="font-mono">{fmt(w / W0, 2)}× w₀</span>,
          ],
        ]}
      />

      <VizNote>
        Wzór I = I<sub>s</sub>(e<sup>U/U<sub>T</sub></sup> − 1), U<sub>T</sub> = kT/e ≈ {fmtFixed(UT * 1000, 1)} mV przy 300 K, to klasyczne równanie diody — podręcznik opisuje
        tylko kształt charakterystyki (rys. 6.8). Przyjęto I<sub>s</sub> = 10⁻¹⁴ A i U<sub>D</sub> = 0,75 V. Przy polaryzacji zaporowej I → −I<sub>s</sub>
        (przełącz oś na log, by zobaczyć stały prąd nasycenia); przebicia nie modelujemy.
      </VizNote>
    </VizCard>
  );
}
