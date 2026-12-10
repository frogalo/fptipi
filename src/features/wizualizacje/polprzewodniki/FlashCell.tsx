import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, makeChartKeyHandler } from '../ui';
import { ChartFrame, Sub, Swatch, clamp, fmt, fmtFixed, pathFrom, svgPointerX } from './common';

/**
 * Komórka pamięci Flash EEPROM — podręcznik, rozdz. 7.4 (oraz 7.2, tabela 7.1).
 * Ładunek na bramce pływającej = „0” logiczne, komórka skasowana = „1”. Kasowanie tylko całymi blokami,
 * zapis tylko do wcześniej skasowanej komórki, trwałość 10 000 – 100 000 cykli kasowania.
 * Model poglądowy: ładunek przesuwa napięcie progowe U_T z 1 V do 4 V; I_D = K(U_GS − U_T)², K = 0,5 mA/V².
 */

const UT_ERASED = 1;
const UT_PROGRAMMED = 4;
const K = 0.5;
const CELLS = 8;
const BLOCKS = 2;

export const flashId = (ugs: number, ut: number) => (ugs > ut ? K * (ugs - ut) ** 2 : 0);

const W = 640;
const HGT = 280;
const PAD = { top: 16, right: 16, bottom: 44, left: 56 };
const U_MAX = 6;
const I_MAX = 6;
const xPx = (v: number) => PAD.left + (v / U_MAX) * (W - PAD.left - PAD.right);
const yPx = (mA: number) => HGT - PAD.bottom - (clamp(mA, 0, I_MAX) / I_MAX) * (HGT - PAD.top - PAD.bottom);
const curve = (ut: number) =>
  pathFrom(
    Array.from({ length: 241 }, (_, i) => {
      const v = (i / 240) * U_MAX;
      const id = flashId(v, ut);
      return [xPx(v), id <= I_MAX ? yPx(id) : NaN] as [number, number];
    }),
  );
const PATH_ERASED = curve(UT_ERASED);
const PATH_PROG = curve(UT_PROGRAMMED);

type Bit = 0 | 1;

export default function FlashCell() {
  const [cells, setCells] = useState<Bit[][]>(() => Array.from({ length: BLOCKS }, () => Array<Bit>(CELLS).fill(1)));
  const [erases, setErases] = useState<number[]>(() => Array(BLOCKS).fill(0));
  const [sel, setSel] = useState<{ b: number; c: number }>({ b: 0, c: 2 });
  const [uRead, setURead] = useState(2.5);
  const [hoverU, setHoverU] = useState<number | null>(null);
  const [msg, setMsg] = useState<string>('Wszystkie komórki skasowane (stan „1”). Wybierz komórkę i zapisz w niej „0”.');

  const bit = cells[sel.b][sel.c];
  const ut = bit === 0 ? UT_PROGRAMMED : UT_ERASED;
  const idRead = flashId(uRead, ut);
  const readsAs: Bit = idRead > 0.01 ? 1 : 0;

  const write = (v: Bit) => {
    if (v === bit) {
      setMsg(`Komórka ma już wartość „${v}”.`);
      return;
    }
    if (v === 1) {
      setMsg('Nie można zapisać „1” w zapisanej komórce — Flash kasuje tylko całe bloki. Najpierw skasuj blok.');
      return;
    }
    setCells((prev) => prev.map((blk, b) => (b === sel.b ? blk.map((x, c) => (c === sel.c ? 0 : x)) : blk)));
    setMsg('Zapis: wysokie napięcie na bramce sterującej wprowadza elektrony na bramkę pływającą — napięcie progowe rośnie, komórka = „0”.');
  };

  const eraseBlock = () => {
    setCells((prev) => prev.map((blk, b) => (b === sel.b ? blk.map(() => 1 as Bit) : blk)));
    setErases((prev) => prev.map((n, b) => (b === sel.b ? n + 1 : n)));
    setMsg(`Kasowanie bloku ${sel.b + 1}: odwrócona polaryzacja usuwa ładunek ze wszystkich ${CELLS} komórek naraz (nie da się skasować pojedynczej komórki).`);
  };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const x = svgPointerX(e, W);
    setHoverU(clamp(((x - PAD.left) / (W - PAD.left - PAD.right)) * U_MAX, 0, U_MAX));
  };
  const hu = hoverU ?? uRead;
  const onKeyDown = makeChartKeyHandler(0, U_MAX, hu, setHoverU);

  const xTicks = [0, 1, 2, 3, 4, 5, 6].map((v) => ({ px: xPx(v), label: String(v) }));
  const yTicks = [0, 2, 4, 6].map((v) => ({ px: yPx(v), label: String(v) }));

  // przekrój komórki
  const CW = 640;
  const CH = 230;
  const SY = 130;
  const nFg = bit === 0 ? 9 : 0;

  const btn = 'font-mono text-[14px] px-3 py-1.5 rounded-lg border border-line text-txt hover:border-amber hover:text-amber transition-colors cursor-pointer';

  return (
    <VizCard
      id="flash"
      title="Komórka pamięci Flash EEPROM"
      source="Podręcznik, rozdz. 7.4 oraz 7.2, tabela 7.1"
      intro={
        <>
          Komórka Flash to tranzystor MOS z dodatkową, izolowaną <b className="text-txt">bramką pływającą</b>. Elektrony wprowadzone na nią podczas zapisu pozostają tam
          przez lata i podnoszą napięcie progowe — taka komórka przy napięciu odczytu nie przewodzi i oznacza <b className="text-txt">„0”</b>. Komórka skasowana
          (bez ładunku) przewodzi — <b className="text-txt">„1”</b>. Kasować można tylko cały blok, a zapisywać tylko skasowane komórki.
        </>
      }
    >
      <div className="mb-4">
        {cells.map((blk, b) => (
          <div key={b} className="flex flex-wrap items-center gap-1.5 mb-2">
            <span className="font-mono text-[13px] text-muted w-[150px]">
              Blok {b + 1} · kasowań: {erases[b]}
            </span>
            {blk.map((v, c) => {
              const active = sel.b === b && sel.c === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Blok ${b + 1}, komórka ${c + 1}, wartość ${v}`}
                  onClick={() => setSel({ b, c })}
                  className={`font-mono text-[15px] w-9 h-9 rounded-lg border transition-colors cursor-pointer ${
                    active ? 'border-amber text-amber bg-amber/10' : 'border-line text-txt hover:border-amber/60'
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="button" className={btn} onClick={() => write(0)}>
            Zapisz „0” w komórce
          </button>
          <button type="button" className={btn} onClick={() => write(1)}>
            Zapisz „1” w komórce
          </button>
          <button type="button" className={btn} onClick={eraseBlock}>
            Skasuj blok {sel.b + 1}
          </button>
        </div>
        <p className="text-[15px] mt-3 mb-0" role="status">
          {msg}
        </p>
      </div>

      <VizControls>
        <VizSlider label="Napięcie odczytu na bramce sterującej" value={uRead} min={0} max={6} step={0.1} onChange={setURead} display={`${fmtFixed(uRead, 1)} V`} />
      </VizControls>

      <div className="grid grid-cols-1 gap-4">
        <VizFigure caption={`Wybrana komórka: blok ${sel.b + 1}, nr ${sel.c + 1} — ${bit === 0 ? 'ładunek na bramce pływającej („0”)' : 'bez ładunku („1”)'}.`}>
          <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full min-w-[640px] h-auto select-none" role="img" aria-label={`Przekrój komórki Flash, stan ${bit}`}>
            <rect x={40} y={SY} width={560} height={CH - SY - 10} fill={VIZ_COLORS[1]} fillOpacity={0.1} stroke={VIZ_COLORS[1]} strokeOpacity={0.5} />
            <text x={590} y={CH - 18} textAnchor="end" fontSize={13} fill={VIZ_AXIS.text}>podłoże p</text>
            <rect x={80} y={SY} width={130} height={50} rx={8} fill={VIZ_COLORS[0]} fillOpacity={0.28} stroke={VIZ_COLORS[0]} strokeWidth={2} />
            <rect x={430} y={SY} width={130} height={50} rx={8} fill={VIZ_COLORS[0]} fillOpacity={0.28} stroke={VIZ_COLORS[0]} strokeWidth={2} />
            <text x={145} y={SY + 32} textAnchor="middle" fontSize={15} fill={VIZ_AXIS.strong}>n⁺ (S)</text>
            <text x={495} y={SY + 32} textAnchor="middle" fontSize={15} fill={VIZ_AXIS.strong}>n⁺ (D)</text>
            {/* kanał przy odczycie */}
            {readsAs === 1 && <rect x={210} y={SY} width={220} height={7} fill={VIZ_COLORS[0]} fillOpacity={0.8} />}
            {/* cienki tlenek tunelowy */}
            <rect x={200} y={SY - 10} width={240} height={10} fill={VIZ_AXIS.text} fillOpacity={0.25} stroke={VIZ_AXIS.text} />
            {/* bramka pływająca */}
            <rect x={200} y={SY - 44} width={240} height={34} rx={3} fill={VIZ_COLORS[2]} fillOpacity={0.25} stroke={VIZ_COLORS[2]} strokeWidth={2} />
            <text x={446} y={SY - 22} fontSize={13} fill={VIZ_AXIS.text}>bramka pływająca</text>
            {Array.from({ length: nFg }, (_, i) => (
              <circle key={i} cx={222 + i * 25} cy={SY - 27} r={6} fill={VIZ_COLORS[0]} />
            ))}
            {/* izolator międzybramkowy */}
            <rect x={200} y={SY - 56} width={240} height={12} fill={VIZ_AXIS.text} fillOpacity={0.25} stroke={VIZ_AXIS.text} />
            {/* bramka sterująca */}
            <rect x={200} y={SY - 90} width={240} height={34} rx={3} fill={VIZ_COLORS[3]} fillOpacity={0.35} stroke={VIZ_COLORS[3]} strokeWidth={2} />
            <text x={320} y={SY - 68} textAnchor="middle" fontSize={14} fill={VIZ_AXIS.strong}>bramka sterująca (G)</text>
            <text x={320} y={20} textAnchor="middle" fontSize={14} fill={VIZ_AXIS.text} fontFamily="monospace">
              odczyt: U<Sub>G</Sub> = {fmtFixed(uRead, 1)} V → I<Sub>D</Sub> = {fmt(idRead, 2)} mA → „{readsAs}”
            </text>
          </svg>
        </VizFigure>

        <div>
          <VizLegend
            items={[
              { name: <>skasowana „1” (U<sub>T</sub> = {UT_ERASED} V)</>, color: VIZ_COLORS[0] },
              { name: <>zapisana „0” (U<sub>T</sub> = {UT_PROGRAMMED} V)</>, color: VIZ_COLORS[1] },
            ]}
          />
          <VizFigure>
            <svg
              viewBox={`0 0 ${W} ${HGT}`}
              className="w-full min-w-[640px] h-auto select-none touch-pan-y"
              role="img"
              aria-label="Charakterystyki przejściowe komórki Flash w stanie skasowanym i zapisanym"
              tabIndex={0}
              onPointerMove={onMove}
              onPointerDown={onMove}
              onKeyDown={onKeyDown}
            >
              <ChartFrame W={W} H={HGT} pad={PAD} xTicks={xTicks} yTicks={yTicks} xLabel={<>Napięcie bramki U<Sub>GS</Sub> [V]</>} yLabel={<>Prąd drenu I<Sub>D</Sub> [mA]</>} />
              <line x1={xPx(uRead)} x2={xPx(uRead)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.strong} strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={xPx(uRead) + 6} y={PAD.top + 14} fontSize={12} fill={VIZ_AXIS.strong}>
                U odczytu
              </text>
              <path d={PATH_ERASED} fill="none" stroke={VIZ_COLORS[0]} strokeWidth={bit === 1 ? 3 : 2} />
              <path d={PATH_PROG} fill="none" stroke={VIZ_COLORS[1]} strokeWidth={bit === 0 ? 3 : 2} />
              <g pointerEvents="none">
                <line x1={xPx(hu)} x2={xPx(hu)} y1={PAD.top} y2={HGT - PAD.bottom} stroke={VIZ_AXIS.text} strokeDasharray="3 3" />
                <circle cx={xPx(hu)} cy={yPx(flashId(hu, UT_ERASED))} r={4.5} fill={VIZ_COLORS[0]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
                <circle cx={xPx(hu)} cy={yPx(flashId(hu, UT_PROGRAMMED))} r={4.5} fill={VIZ_COLORS[1]} stroke={VIZ_AXIS.surface} strokeWidth={2} />
              </g>
            </svg>
          </VizFigure>
        </div>
      </div>

      <VizReadout
        head={[<>U<sub>GS</sub> = {fmtFixed(hu, 2)} V</>, <>I<sub>D</sub></>, 'Odczyt']}
        rows={[
          [<><Swatch color={VIZ_COLORS[0]} />skasowana</>, <span className="font-mono">{fmt(flashId(hu, UT_ERASED), 3)} mA</span>, flashId(hu, UT_ERASED) > 0.01 ? '„1” (przewodzi)' : '„0” (nie przewodzi)'],
          [<><Swatch color={VIZ_COLORS[1]} />zapisana</>, <span className="font-mono">{fmt(flashId(hu, UT_PROGRAMMED), 3)} mA</span>, flashId(hu, UT_PROGRAMMED) > 0.01 ? '„1” (przewodzi)' : '„0” (nie przewodzi)'],
        ]}
      />

      <VizNote>
        Napięcie odczytu musi leżeć między dwoma napięciami progowymi — inaczej obie komórki dadzą ten sam wynik (sprawdź suwakiem). Podręcznik podaje: zapis/kasowanie
        wysokim napięciem 20–40 V, około 10 000–100 000 cykli kasowania (NAND ok. 10× trwalsza niż NOR). Wartości U<sub>T</sub> = 1 V / 4 V są poglądowe.
      </VizNote>
    </VizCard>
  );
}
