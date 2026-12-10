import React, { useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizSlider, VizToggle } from '../ui';
import { fmt } from './format';
import { type Dom, T_CURIE, T_CURIE_MAX, T_CURIE_MIN, moWrite } from './physics';

/**
 * CD-MO (rozdz. 8.3, rys. 8.10–8.12): zapis przez podgrzanie domen do temperatury Curie w polu elektromagnesu
 * (metody OMM i MFMM), odczyt przez obrót płaszczyzny polaryzacji przy odbiciu (rotacja Kerra).
 */

const N = 16;
const W = 640;
const H = 360;
const X0 = 70;
const X1 = W - 12;
const DW = (X1 - X0) / N;
const dx = (i: number) => X0 + i * DW;

const Y_BITS = 20;
const Y_LASER = 34;
const Y_DOM = 92;
const DOM_H = 66;
const Y_MAG = 196;
const Y_KERR = 268;
const Y_READ = 330;

const INIT_BITS: (0 | 1)[] = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1];
const CLEAN: Dom[] = Array.from({ length: N }, () => -1 as Dom);
const KERR_DEG = 25; // obrót przesadzony dla czytelności (rzeczywisty ułamek stopnia)

type Method = 'omm' | 'mfmm';

export default function MagnetoOptic() {
  const [method, setMethod] = useState<Method>('omm');
  const [fieldUp, setFieldUp] = useState(true);
  const [temp, setTemp] = useState(200);
  const [bits, setBits] = useState<(0 | 1)[]>(INIT_BITS);
  const [domains, setDomains] = useState<Dom[]>(CLEAN);
  const [msg, setMsg] = useState<string | null>(null);

  const hot = temp >= T_CURIE;
  const read = domains.map((d) => (d === 1 ? 1 : 0));

  const write = () => {
    setDomains((d) => moWrite(d, bits, method, temp, fieldUp));
    setMsg(
      hot
        ? method === 'omm'
          ? `OMM: laser podgrzał domeny z bitem 1 powyżej T_C; obróciły się zgodnie z polem (${fieldUp ? 'N ku górze' : 'S ku górze'}).`
          : 'MFMM: laser stale grzeje każdą domenę, a pole odwraca się zgodnie z bitem — zapisano całą ścieżkę.'
        : `Plamka ma tylko ${temp} °C < T_C — pole elektromagnesu jest zbyt słabe, żeby przemagnesować zimny nośnik.`,
    );
  };
  const erase = () => {
    if (hot) setDomains(CLEAN);
    setMsg(hot ? 'Kasowanie: podgrzanie do T_C w polu przeciwnym — przywrócono pierwotny kierunek (rys. 8.12 b).' : 'Bez podgrzania do temperatury Curie kasowanie nie działa.');
  };

  const laserOn = (i: number) => (method === 'mfmm' ? true : bits[i] === 1);
  const fieldAt = (i: number) => (method === 'mfmm' ? bits[i] === 1 : fieldUp);
  const domColor = (d: Dom) => (d === 1 ? VIZ_COLORS[1] : VIZ_COLORS[0]);

  return (
    <VizCard
      id="cd-mo"
      title="CD-MO — zapis magnetooptyczny i odczyt efektem Kerra"
      source="Podręcznik, rozdz. 8.3, rys. 8.10–8.12"
      intro={
        <>
          Domeny warstwy magnetycznej (100 nm) są ustawione prostopadle do powierzchni płyty. Pole elektromagnesu jest
          zbyt słabe, by je przemagnesować — dopiero wiązka lasera, która podgrzeje domenę do{' '}
          <b className="text-txt">temperatury Curie (150 ÷ 180 °C)</b>, pozwala jej obrócić się zgodnie z polem.
          W <b className="text-txt">OMM</b> pole jest stałe, a laser włącza się tylko dla wybranych domen; w{' '}
          <b className="text-txt">MFMM</b> moc lasera jest stała, a zmienia się pole. Odczyt: kierunek namagnesowania
          obraca płaszczyznę polaryzacji odbitego światła (rotacja Kerra), a analizator zamienia to na poziom sygnału.
        </>
      }
    >
      <VizControls>
        <div className="flex flex-col gap-1">
          <span>Metoda zapisu</span>
          <VizToggle label="Metoda zapisu" value={method} onChange={setMethod} options={[{ value: 'omm', label: 'OMM' }, { value: 'mfmm', label: 'MFMM' }]} />
        </div>
        <VizSlider label="Temperatura plamki" value={temp} min={20} max={250} step={5} onChange={setTemp} display={`${temp} °C`} />
        <div className="flex flex-col gap-1">
          <span>Pole elektromagnesu {method === 'mfmm' && <span className="text-muted">(MFMM: wg bitów)</span>}</span>
          <VizToggle
            label="Kierunek pola"
            value={method === 'mfmm' ? 'bits' : fieldUp ? 'up' : 'down'}
            onChange={(v) => method === 'omm' && setFieldUp(v === 'up')}
            options={method === 'mfmm' ? [{ value: 'bits', label: 'zgodnie z bitem' }] : [{ value: 'up', label: 'N ku górze' }, { value: 'down', label: 'S ku górze' }]}
          />
        </div>
      </VizControls>

      <div className="flex flex-wrap gap-2 mb-3">
        <button type="button" onClick={write} className="font-mono text-[14px] px-3 py-1.5 rounded-lg border border-amber text-amber bg-amber/10 cursor-pointer">
          Zapisz ścieżkę
        </button>
        <button type="button" onClick={erase} className="font-mono text-[14px] px-3 py-1.5 rounded-lg border border-line text-muted hover:text-txt cursor-pointer">
          Wyczyść płytę
        </button>
        <span className={`self-center font-mono text-[14px] ${hot ? 'text-txt' : 'text-muted'}`}>
          {hot ? `T ≥ T_C (${T_CURIE} °C): domeny mogą się obrócić` : `T < T_C (${T_CURIE} °C): zapis niemożliwy`}
        </span>
      </div>

      <VizLegend
        items={[
          { name: 'Domena N ku górze (logiczna 1)', color: VIZ_COLORS[1] },
          { name: 'Domena S ku górze (0, płyta czysta)', color: VIZ_COLORS[0] },
          { name: 'Wiązka lasera', color: VIZ_COLORS[3] },
        ]}
      />

      <VizFigure caption={msg ?? 'Kliknij bity w górnym wierszu, żeby zmienić dane, potem „Zapisz ścieżkę”.'}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px] h-auto select-none" role="group" aria-label="Przekrój ścieżki płyty magnetooptycznej z domenami, laserem, elektromagnesem i odczytem Kerra">
          {/* dane do zapisu */}
          <text x={X0 - 8} y={Y_BITS + 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>dane</text>
          {bits.map((b, i) => (
            <g key={`b${i}`} className="cursor-pointer" role="button" tabIndex={0} aria-label={`Bit ${i + 1} = ${b}, kliknij aby zmienić`}
              onClick={() => setBits((bs) => bs.map((v, j) => (j === i ? ((1 - v) as 0 | 1) : v)))}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBits((bs) => bs.map((v, j) => (j === i ? ((1 - v) as 0 | 1) : v))); } }}>
              <rect x={dx(i) + 3} y={Y_BITS - 11} width={DW - 6} height={20} rx={4} fill="transparent" stroke={VIZ_AXIS.grid} />
              <text x={dx(i) + DW / 2} y={Y_BITS + 4} textAnchor="middle" fontSize={13} fontFamily="monospace" fontWeight={700} fill={VIZ_AXIS.strong}>{b}</text>
            </g>
          ))}

          {/* laser (od strony warstwy przezroczystej) */}
          <text x={X0 - 8} y={Y_LASER + 26} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>laser</text>
          {bits.map((_, i) =>
            laserOn(i) ? (
              <path key={`l${i}`} d={`M${dx(i) + DW / 2 - 9},${Y_LASER} L${dx(i) + DW / 2 + 9},${Y_LASER} L${dx(i) + DW / 2 + 3},${Y_DOM - 4} L${dx(i) + DW / 2 - 3},${Y_DOM - 4} Z`} fill={VIZ_COLORS[3]} fillOpacity={hot ? 0.75 : 0.3} />
            ) : null,
          )}
          <line x1={X0} x2={X1} y1={Y_DOM - 4} y2={Y_DOM - 4} stroke={VIZ_AXIS.grid} strokeWidth={6} strokeOpacity={0.6} />

          {/* domeny */}
          <text x={X0 - 8} y={Y_DOM + DOM_H / 2 + 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>domeny</text>
          {domains.map((d, i) => {
            const c = domColor(d);
            const xm = dx(i) + DW / 2;
            return (
              <g key={`d${i}`}>
                <rect x={dx(i) + 2} y={Y_DOM} width={DW - 4} height={DOM_H} rx={3} fill={c} fillOpacity={0.16} stroke={c} strokeWidth={2} />
                <text x={xm} y={Y_DOM + 14} textAnchor="middle" fontSize={11} fontWeight={700} fill={VIZ_AXIS.strong}>{d === 1 ? 'N' : 'S'}</text>
                <text x={xm} y={Y_DOM + DOM_H - 5} textAnchor="middle" fontSize={11} fontWeight={700} fill={VIZ_AXIS.strong}>{d === 1 ? 'S' : 'N'}</text>
                <path d={d === 1 ? `M${xm},${Y_DOM + 48} L${xm},${Y_DOM + 22} M${xm - 5},${Y_DOM + 28} L${xm},${Y_DOM + 21} L${xm + 5},${Y_DOM + 28}` : `M${xm},${Y_DOM + 20} L${xm},${Y_DOM + 46} M${xm - 5},${Y_DOM + 40} L${xm},${Y_DOM + 47} L${xm + 5},${Y_DOM + 40}`} fill="none" stroke={c} strokeWidth={2} />
              </g>
            );
          })}

          {/* elektromagnes: kierunek pola pod każdą domeną */}
          <text x={X0 - 8} y={Y_MAG + 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>pole H</text>
          <rect x={X0} y={Y_MAG - 16} width={X1 - X0} height={32} rx={6} fill={VIZ_AXIS.grid} fillOpacity={0.25} />
          {bits.map((_, i) => {
            const up = fieldAt(i);
            const xm = dx(i) + DW / 2;
            return <path key={`h${i}`} d={up ? `M${xm},${Y_MAG + 10} L${xm},${Y_MAG - 10} M${xm - 4},${Y_MAG - 5} L${xm},${Y_MAG - 11} L${xm + 4},${Y_MAG - 5}` : `M${xm},${Y_MAG - 10} L${xm},${Y_MAG + 10} M${xm - 4},${Y_MAG + 5} L${xm},${Y_MAG + 11} L${xm + 4},${Y_MAG + 5}`} fill="none" stroke={VIZ_AXIS.strong} strokeWidth={1.5} />;
          })}

          {/* odczyt: polaryzacja odbitego światła */}
          <text x={X0 - 8} y={Y_KERR + 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>polaryzacja</text>
          {domains.map((d, i) => {
            const xm = dx(i) + DW / 2;
            const a = ((d === 1 ? KERR_DEG : -KERR_DEG) * Math.PI) / 180;
            const L = 15;
            return (
              <g key={`k${i}`}>
                <line x1={xm} x2={xm} y1={Y_KERR - L} y2={Y_KERR + L} stroke={VIZ_AXIS.grid} strokeWidth={1} strokeDasharray="2 2" />
                <line x1={xm - L * Math.sin(a)} y1={Y_KERR + L * Math.cos(a)} x2={xm + L * Math.sin(a)} y2={Y_KERR - L * Math.cos(a)} stroke={domColor(d)} strokeWidth={2.5} strokeLinecap="round" />
              </g>
            );
          })}
          <text x={X0 - 8} y={Y_READ - 6} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>odczyt</text>
          {read.map((b, i) => (
            <text key={`r${i}`} x={dx(i) + DW / 2} y={Y_READ - 6} textAnchor="middle" fontSize={13} fontFamily="monospace" fontWeight={700} fill={b === bits[i] ? VIZ_AXIS.strong : VIZ_COLORS[4]}>{b}</text>
          ))}
          <text x={X1} y={H - 4} textAnchor="end" fontSize={11} fill={VIZ_AXIS.text}>obrót Kerra przesadzony ({KERR_DEG}°) dla czytelności · na różowo: odczyt ≠ dane</text>
        </svg>
      </VizFigure>

      <VizNote>
        Z podręcznika: warstwa magnetyczna 100 nm z cząstek jednodomenowych, domeny prostopadłe do powierzchni,
        temperatura Curie 150 ÷ 180 °C; „nowe” dane zapisuje się na „starych” bez wcześniejszego kasowania. Próg
        T_C = {T_CURIE} °C to środek podanego zakresu ({T_CURIE_MIN}–{T_CURIE_MAX} °C, założenie). Przypisanie
        „N ku górze = 1” jest przykładowe, jak w podręczniku („np. logiczną jedynkę”). W OMM domeny z bitem 0 nie są
        grzane, więc zachowują poprzedni stan — dlatego przy stałym polu wygodnie jest najpierw wyczyścić ścieżkę.
        Temperatura {fmt(temp, 0)} °C dotyczy obszaru pod wiązką.
      </VizNote>
    </VizCard>
  );
}
