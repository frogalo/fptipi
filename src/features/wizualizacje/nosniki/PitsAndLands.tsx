import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from '../ui';
import { fmt, pointerFrac } from './format';
import {
  CD_CELL_UM,
  LAMBDA_CD_NM,
  N_PC,
  SPOT_CD_UM,
  bitsToPits,
  detectorSignal,
  lambdaInPc,
  pitLevel,
  pitPhase,
  quarterWaveDepth,
  transitionsToBits,
} from './physics';

/**
 * Odczyt pitów i landów (rozdz. 8.2, rys. 8.6 i 8.8).
 * Głębokość pitu d → różnica faz φ = 2π·2d/λₙ → poziom sygnału nad pitem cos²(φ/2).
 * Sygnał fotodetektora = poziomy komórek uśrednione profilem plamki 1,7 µm; „1” = zmiana poziomu.
 */

const FIG_8_8 = '0000000100010010000100000000'.split('').map(Number) as (0 | 1)[];
const N = FIG_8_8.length;
const SPOT_CELLS = SPOT_CD_UM / CD_CELL_UM;

const W = 640;
const X0 = 44;
const X1 = W - 14;
const CW = (X1 - X0) / N;
const cx = (cells: number) => X0 + cells * CW;

// Pasy rysunku
const BITS_Y = 22;
const SURF_Y = 70; // powierzchnia landu (warstwa odbijająca)
const PIT_MAX_PX = 34; // głębokość 250 nm
const SIG_TOP = 150;
const SIG_BOT = 290;
const H = 330;
const sy = (v: number) => SIG_BOT - v * (SIG_BOT - SIG_TOP);

export default function PitsAndLands() {
  const [pits, setPits] = useState<boolean[]>(() => bitsToPits(FIG_8_8));
  const [depth, setDepth] = useState(126);
  const [spot, setSpot] = useState(9);

  const lvl = pitLevel(depth);
  const phi = pitPhase(depth);
  const contrast = 1 - lvl;
  const bits = useMemo(() => transitionsToBits(pits), [pits]);

  const { path, detected } = useMemo(() => {
    const pts: string[] = [];
    const samples: { x: number; s: number }[] = [];
    for (let x = 0; x <= N + 1e-9; x += 0.05) {
      const s = detectorSignal(pits, lvl, x, SPOT_CELLS);
      samples.push({ x, s });
      pts.push(`${cx(x).toFixed(1)},${sy(s).toFixed(1)}`);
    }
    // detekcja: przejście przez próg w połowie między poziomem landu i pitu
    const thr = (1 + lvl) / 2;
    const det = new Set<number>();
    if (contrast > 0.15) {
      for (let i = 1; i < samples.length; i++) {
        if ((samples[i - 1].s - thr) * (samples[i].s - thr) < 0) det.add(Math.round(samples[i].x));
      }
    }
    return { path: `M${pts.join('L')}`, detected: det };
  }, [pits, lvl, contrast]);

  const spotSignal = detectorSignal(pits, lvl, spot, SPOT_CELLS);
  const pitPx = (depth / 250) * PIT_MAX_PX;
  const okRead = contrast > 0.15 && bits.every((b, i) => (b === 1) === detected.has(i));

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => setSpot(pointerFrac(e, W, X0, X1) * N);
  const onSpotKey = makeChartKeyHandler(0, N, spot, setSpot, { step: 0.25 });
  const toggle = (i: number) => setPits((p) => p.map((v, j) => (j === i ? !v : v)));

  // fale odbite (wstawka)
  const WW = 640;
  const WH = 150;
  const wave = (shift: number, amp: number, yMid: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= 200; x += 2) {
      const ph = (x / 200) * 4 * Math.PI;
      pts.push(`${(60 + x * 2.8).toFixed(1)},${(yMid - amp * Math.sin(ph - shift)).toFixed(1)}`);
    }
    return `M${pts.join('L')}`;
  };
  const sumAmp = Math.cos(phi / 2); // ½(sin x + sin(x−φ)) = cos(φ/2)·sin(x − φ/2)

  return (
    <VizCard
      id="pity"
      title="Odczyt pitów i landów"
      source="Podręcznik, rozdz. 8.2, rys. 8.6 i 8.8"
      intro={
        <>
          Pit ma głębokość <b className="text-txt">λ/4 w poliwęglanie</b>, więc fala odbita od landu jest opóźniona o
          λ/4 + λ/4 = λ/2 względem fali z dna pitu i obie się wygaszają. Detektor widzi stały poziom nad landem i nad
          pitem (logiczne „0”), a <b className="text-txt">zmiana poziomu na krawędzi pitu to logiczna „1”</b>. Kliknij
          komórkę ścieżki, żeby wstawić lub usunąć pit; najedź na wykres, żeby przesunąć plamkę lasera.
        </>
      }
    >
      <VizControls>
        <VizSlider
          label="Głębokość pitu d"
          value={depth}
          min={0}
          max={250}
          step={1}
          onChange={setDepth}
          display={`${depth} nm`}
        />
        <div className="flex flex-col gap-1 justify-end">
          <button
            type="button"
            onClick={() => {
              setPits(bitsToPits(FIG_8_8));
              setDepth(126);
            }}
            className="font-mono text-[14px] px-3 py-1.5 rounded-lg border border-line text-muted hover:text-txt cursor-pointer self-start"
          >
            Przywróć wzór z rys. 8.8
          </button>
        </div>
      </VizControls>

      <VizLegend
        items={[
          { name: 'Sygnał fotodetektora', color: VIZ_COLORS[0] },
          { name: 'Próg decyzyjny', color: VIZ_AXIS.text, dashed: true },
          { name: 'Wykryta „1” (zmiana poziomu)', color: VIZ_COLORS[1] },
        ]}
      />

      <VizFigure caption={`Ścieżka: ${N} komórek po ${fmt(CD_CELL_UM * 1000, 0)} nm (najkrótszy pit CD = 3 komórki = 0,833 µm), plamka ${fmt(SPOT_CD_UM, 1)} µm.`}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full min-w-[640px] h-auto select-none touch-pan-y"
          role="group"
          aria-label="Przekrój ścieżki z pitami i landami oraz sygnał fotodetektora wzdłuż ścieżki"
          tabIndex={0}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onKeyDown={onSpotKey}
        >
          {/* strumień bitów */}
          <text x={X0 - 8} y={BITS_Y + 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>bity</text>
          {bits.map((b, i) => (
            <text
              key={`b${i}`}
              x={cx(i)}
              y={BITS_Y + 4}
              textAnchor="middle"
              fontSize={12}
              fontFamily="monospace"
              fontWeight={b ? 700 : 400}
              fill={b ? VIZ_AXIS.strong : VIZ_AXIS.text}
            >
              {b}
            </text>
          ))}

          {/* przekrój ścieżki: land = powierzchnia, pit = wgłębienie */}
          <text x={X0 - 8} y={SURF_Y + 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>ścieżka</text>
          <path
            d={(() => {
              let d = `M${X0},${SURF_Y}`;
              pits.forEach((p, i) => {
                const y = p ? SURF_Y + pitPx : SURF_Y;
                d += `L${cx(i)},${y}L${cx(i + 1)},${y}`;
              });
              return d;
            })()}
            fill="none"
            stroke={VIZ_AXIS.strong}
            strokeWidth={2}
          />
          {pits.map((p, i) => (
            <rect
              key={`c${i}`}
              x={cx(i)}
              y={SURF_Y - 16}
              width={CW}
              height={PIT_MAX_PX + 26}
              fill={p ? VIZ_AXIS.grid : 'transparent'}
              fillOpacity={p ? 0.35 : 0}
              role="button"
              tabIndex={0}
              aria-pressed={p}
              aria-label={`Komórka ${i + 1}: ${p ? 'pit' : 'land'} — zmień`}
              className="cursor-pointer"
              onClick={() => toggle(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  toggle(i);
                }
              }}
            >
              <title>{`Komórka ${i + 1}: ${p ? 'pit' : 'land'} — kliknij, aby zmienić`}</title>
            </rect>
          ))}
          {/* plamka lasera */}
          <ellipse
            cx={cx(spot)}
            cy={SURF_Y + pitPx / 2}
            rx={(SPOT_CELLS / 2) * CW}
            ry={10}
            fill={VIZ_COLORS[0]}
            fillOpacity={0.18}
            stroke={VIZ_COLORS[0]}
            strokeWidth={1.5}
            pointerEvents="none"
          />
          <text x={cx(spot)} y={SURF_Y + PIT_MAX_PX + 24} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text} pointerEvents="none">
            plamka 1,7 µm
          </text>

          {/* wykres sygnału */}
          {[0, 0.5, 1].map((t) => (
            <g key={`g${t}`}>
              <line x1={X0} x2={X1} y1={sy(t)} y2={sy(t)} stroke={VIZ_AXIS.grid} strokeWidth={1} />
              <text x={X0 - 6} y={sy(t) + 4} textAnchor="end" fontSize={11} fontFamily="monospace" fill={VIZ_AXIS.text}>
                {fmt(t, 1)}
              </text>
            </g>
          ))}
          <text x={12} y={(SIG_TOP + SIG_BOT) / 2} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text} transform={`rotate(-90 12 ${(SIG_TOP + SIG_BOT) / 2})`}>
            I / I(land)
          </text>
          <line x1={X0} x2={X1} y1={sy((1 + lvl) / 2)} y2={sy((1 + lvl) / 2)} stroke={VIZ_AXIS.text} strokeDasharray="4 4" strokeWidth={1} />
          <path d={path} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={2} strokeLinejoin="round" />
          {[...detected].map((i) => (
            <g key={`d${i}`}>
              <line x1={cx(i)} x2={cx(i)} y1={SIG_TOP - 6} y2={SIG_BOT} stroke={VIZ_COLORS[1]} strokeWidth={1.5} strokeDasharray="2 3" />
              <text x={cx(i)} y={SIG_BOT + 16} textAnchor="middle" fontSize={12} fontWeight={700} fontFamily="monospace" fill={VIZ_COLORS[1]}>
                1
              </text>
            </g>
          ))}
          <text x={(X0 + X1) / 2} y={H - 4} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.text}>
            położenie plamki wzdłuż ścieżki (obrót dysku →)
          </text>
          <line x1={cx(spot)} x2={cx(spot)} y1={SIG_TOP} y2={SIG_BOT} stroke={VIZ_AXIS.text} strokeDasharray="3 3" pointerEvents="none" />
          <circle cx={cx(spot)} cy={sy(spotSignal)} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} pointerEvents="none" />
        </svg>
      </VizFigure>

      <div className="mt-4">
        <VizLegend
          items={[
            { name: 'Fala odbita od landu', color: VIZ_COLORS[2] },
            { name: 'Fala odbita od dna pitu', color: VIZ_COLORS[3] },
            { name: 'Suma (do detektora)', color: VIZ_COLORS[4] },
          ]}
        />
        <VizFigure caption={`Różnica dróg 2d = ${fmt((2 * depth) / lambdaInPc(), 2)}·λₙ → przesunięcie fazy φ = ${fmt(phi / Math.PI, 2)}π`}>
          <svg viewBox={`0 0 ${WW} ${WH}`} className="w-full min-w-[640px] h-auto" role="img" aria-label="Interferencja fal odbitych od landu i od dna pitu">
            <line x1={60} x2={620} y1={75} y2={75} stroke={VIZ_AXIS.grid} strokeWidth={1} />
            <path d={wave(0, 26, 75)} fill="none" stroke={VIZ_COLORS[2]} strokeWidth={2} />
            <path d={wave(phi, 26, 75)} fill="none" stroke={VIZ_COLORS[3]} strokeWidth={2} strokeDasharray="6 4" />
            <path d={wave(phi / 2, 52 * sumAmp, 75)} fill="none" stroke={VIZ_COLORS[4]} strokeWidth={2.5} />
            <text x={50} y={20} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>E</text>
            <text x={620} y={WH - 6} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>
              natężenie sumy: {fmt(lvl, 2)} · I(land)
            </text>
          </svg>
        </VizFigure>
      </div>

      <VizReadout
        head={['Wielkość', 'Wartość', 'Komentarz']}
        rows={[
          ['λ₀ (GaAlAs, powietrze)', <span className="font-mono">{LAMBDA_CD_NM} nm</span>, 'rozdz. 8.2'],
          [`λₙ = λ₀ / n (n = ${fmt(N_PC, 2)})`, <span className="font-mono">{fmt(lambdaInPc(), 0)} nm</span>, '„około 500 nm”'],
          ['d = λₙ / 4', <span className="font-mono">{fmt(quarterWaveDepth(), 1)} nm</span>, '„około 125 nm” — pełne wygaszenie'],
          ['Poziom nad pitem cos²(φ/2)', <span className="font-mono">{fmt(lvl, 2)}</span>, contrast > 0.15 ? `kontrast ${fmt(contrast * 100, 0)}%` : 'brak kontrastu — detektor nie rozróżni pitu od landu'],
          ['Odczyt bitów', <span className="font-mono">{okRead ? 'poprawny' : 'błędny'}</span>, okRead ? 'każda krawędź pitu daje „1”' : 'krawędzie nie dają wyraźnej zmiany sygnału'],
        ]}
      />

      <VizNote>
        Model uproszczony: nad pitem połowa amplitudy plamki odbija się od dna pitu, a połowa od otaczającego landu
        (pit ma 0,6 µm szerokości, plamka 1,7 µm), stąd I = |½ + ½·e<sup>iφ</sup>|² = cos²(φ/2). Sygnał wzdłuż ścieżki to
        te poziomy uśrednione gaussowskim profilem plamki. Część światła nad pitem jest też rozpraszana — tu pominięta.
      </VizNote>
    </VizCard>
  );
}
