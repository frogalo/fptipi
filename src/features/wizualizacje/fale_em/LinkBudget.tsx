import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider } from '../ui';
import { Dot, F, LineChart, fmt, fmtSig } from './shared';

/**
 * Równanie transmisji mocy (podręcznik, rozdz. 3.4, wzory 3.4.1–3.4.7):
 *   P_O = P_S·G_S·G_O·λ² / (4πR)²
 *   P_O[dBm] = P_S[dBm] + G_S[dB] + G_O[dB] − 20·log10(f_MHz·R_km) − 32,44
 *   S = P_S·G_S / (4πR²),  E = √(60·P_S·G_S) / R
 */

const FREQS = [
  { id: 'f900', fMHz: 900, name: '900 MHz (GSM)' },
  { id: 'f2412', fMHz: 2412, name: '2412 MHz (pasmo 2,4 GHz)' },
  { id: 'f5800', fMHz: 5800, name: '5800 MHz (pasmo 5,8 GHz)' },
];

const fspl = (fMHz: number, rKm: number) => 20 * Math.log10(fMHz * rKm) + 32.44;

const R_MIN = 0.01;
const R_MAX = 100;

function fmtKmShort(km: number) {
  if (km < 1) return `${fmt(km * 1000, 0)} m`;
  return `${fmtSig(km, 3)} km`;
}

function fmtField(vPerM: number) {
  if (vPerM >= 1) return `${fmtSig(vPerM, 3)} V/m`;
  if (vPerM >= 1e-3) return `${fmtSig(vPerM * 1e3, 3)} mV/m`;
  return `${fmtSig(vPerM * 1e6, 3)} µV/m`;
}

function fmtDensity(wPerM2: number) {
  if (wPerM2 >= 1e-3) return `${fmtSig(wPerM2 * 1e3, 3)} mW/m²`;
  if (wPerM2 >= 1e-6) return `${fmtSig(wPerM2 * 1e6, 3)} µW/m²`;
  return `${fmtSig(wPerM2 * 1e9, 3)} nW/m²`;
}

export default function LinkBudget() {
  const [ps, setPs] = useState(20); // dBm
  const [gs, setGs] = useState(6); // dB
  const [go, setGo] = useState(6); // dB
  const [sens, setSens] = useState(-80); // dBm
  const [hover, setHover] = useState<number | null>(1);

  const po = (fMHz: number, rKm: number) => ps + gs + go - fspl(fMHz, rKm);
  const rMax = (fMHz: number) => 10 ** ((ps + gs + go - sens - 32.44) / 20) / fMHz;

  const series = useMemo(
    () =>
      FREQS.map((f, i) => {
        const pts: [number, number][] = [];
        for (let lg = Math.log10(R_MIN); lg <= Math.log10(R_MAX) + 1e-9; lg += 0.02) {
          const r = 10 ** lg;
          pts.push([r, ps + gs + go - fspl(f.fMHz, r)]);
        }
        return { id: f.id, color: VIZ_COLORS[i], pts };
      }),
    [ps, gs, go],
  );

  const psW = 10 ** (ps / 10) / 1000;
  const gsLin = 10 ** (gs / 10);
  const rM = (hover ?? 1) * 1000;
  const S = (psW * gsLin) / (4 * Math.PI * rM * rM);
  const E = Math.sqrt(60 * psW * gsLin) / rM;

  const xTicks = [0.01, 0.1, 1, 10, 100].map((v) => ({ v, label: fmt(v, 2) }));
  const yTicks = [-140, -120, -100, -80, -60, -40, -20, 0, 20].map((v) => ({ v, label: fmt(v, 0) }));

  return (
    <VizCard
      id="bilans"
      title="Równanie transmisji mocy w wolnej przestrzeni"
      source="Podręcznik, rozdz. 3.4, rys. 3.11, wzory (3.4.1)–(3.4.7)"
      intro={
        <>
          Gęstość mocy maleje z kwadratem odległości, a natężenie pola — z odległością. W postaci logarytmicznej:{' '}
          <F>P<sub>O</sub>[dBm] = P<sub>S</sub>[dBm] + G<sub>S</sub>[dB] + G<sub>O</sub>[dB] − 20·log₁₀(f<sub>MHz</sub>·R<sub>km</sub>) − 32,44</F>. Dziesięciokrotnie
          większa odległość (lub częstotliwość) to <b className="text-txt">20 dB</b> mniej mocy odebranej.
        </>
      }
    >
      <VizControls>
        <VizSlider label={<>Moc nadajnika P<sub>S</sub></>} value={ps} min={-10} max={40} step={1} onChange={setPs} display={`${ps} dBm (${fmtSig(psW * 1000, 3)} mW)`} />
        <VizSlider label={<>Zysk anteny nadawczej G<sub>S</sub></>} value={gs} min={0} max={30} step={1} onChange={setGs} display={`${gs} dB`} />
        <VizSlider label={<>Zysk anteny odbiorczej G<sub>O</sub></>} value={go} min={0} max={30} step={1} onChange={setGo} display={`${go} dB`} />
        <VizSlider label="Czułość odbiornika (próg)" value={sens} min={-110} max={-50} step={1} onChange={setSens} display={`${sens} dBm`} />
      </VizControls>

      <VizLegend
        items={[
          ...FREQS.map((f, i) => ({ name: f.name, color: VIZ_COLORS[i] })),
          { name: 'czułość odbiornika', color: VIZ_AXIS.text, dashed: true },
        ]}
      />
      <VizFigure>
        <LineChart
          ariaLabel="Moc odebrana w dBm w funkcji odległości dla trzech częstotliwości"
          height={330}
          xDomain={[R_MIN, R_MAX]}
          xLog
          yDomain={[-140, 20]}
          xTicks={xTicks}
          yTicks={yTicks}
          xTitle="Odległość R [km] (skala logarytmiczna)"
          yTitle="Moc odebrana P_O [dBm]"
          series={series}
          hoverX={hover}
          hoverDots={FREQS.map((f, i) => ({ id: f.id, color: VIZ_COLORS[i], y: hover == null ? NaN : po(f.fMHz, hover) }))}
          onHoverX={setHover}
          overlay={(sc) => (
            <>
              <line x1={sc.left} x2={sc.right} y1={sc.y(sens)} y2={sc.y(sens)} stroke={VIZ_AXIS.text} strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={sc.right - 4} y={sc.y(sens) - 6} textAnchor="end" fontSize={12} fill={VIZ_AXIS.text}>
                próg {sens} dBm
              </text>
            </>
          )}
        />
      </VizFigure>

      {hover != null && (
        <VizReadout
          head={[`R = ${fmtKmShort(hover)}`, 'Tłumienie 20·log(f·R) + 32,44', <>Moc odebrana P<sub>O</sub></>, 'Maks. zasięg (P_O = próg)']}
          rows={FREQS.map((f, i) => [
            <>
              <Dot color={VIZ_COLORS[i]} />
              {f.name}
            </>,
            <span className="font-mono">{fmt(fspl(f.fMHz, hover), 1)} dB</span>,
            <b className="font-mono">{fmt(po(f.fMHz, hover), 1)} dBm</b>,
            <span className="font-mono">{fmtKmShort(rMax(f.fMHz))}</span>,
          ])}
        />
      )}
      <VizReadout
        head={[`Pole w odległości R = ${fmtKmShort(hover ?? 1)} (niezależne od f)`, 'Wzór', 'Wartość']}
        rows={[
          ['powierzchniowa gęstość mocy S', <F>S = P<sub>S</sub>·G<sub>S</sub> / (4π·R²) (3.4.1)</F>, <span className="font-mono">{fmtDensity(S)}</span>],
          ['natężenie pola elektrycznego E', <F>E = √(60·P<sub>S</sub>·G<sub>S</sub>) / R (3.4.2)</F>, <span className="font-mono">{fmtField(E)}</span>],
        ]}
      />
      <VizNote>
        Wolna przestrzeń, antena nadawcza o charakterystyce kulistej z zyskiem G<sub>S</sub>, bez przeszkód i bez tłumienia atmosfery (rozdz. 3.3 dodaje je
        osobno). Stała 32,44 dB = 20·log₁₀(4π·10⁹/c) dla f w MHz i R w km. Próg czułości odbiornika to dodatek do wzorów podręcznika — pokazuje, jak z bilansu
        mocy wynika zasięg.
      </VizNote>
    </VizCard>
  );
}
