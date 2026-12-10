import React, { useMemo, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS, VizCard, VizControls, VizFigure, VizLegend, VizNote, VizReadout, VizSlider, VizToggle } from '../ui';
import { fmt } from './format';
import { DISC_FORMATS, type DiscFormat, pitWidthUm, relativeDensity, spotDiameterUm } from './physics';

/**
 * CD / DVD / Blu-ray (rozdz. 8.2–8.3, rys. 8.13): rozmiar plamki ∝ λ/NA, odstęp ścieżek i minimalna długość pitu.
 * Wszystkie formaty rysowane w tej samej skali (100 px = 1 µm).
 */

const W = 640;
const H = 380;
const SCALE = 100; // px / µm
const CXp = W / 2;
const CYp = H / 2;

/** Prosty deterministyczny generator (mulberry32) — ten sam układ pitów przy każdym renderze. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function trackPits(f: DiscFormat, k: number) {
  const T = f.minPitUm / 3; // pity i przerwy: 3T … 11T
  const r = rng(1000 + k * 17);
  const out: { x: number; len: number }[] = [];
  let x = -W / SCALE / 2 - r() * 6 * T;
  while (x < W / SCALE / 2) {
    const len = (3 + Math.floor(r() * 9)) * T;
    out.push({ x, len });
    x += len + (3 + Math.floor(r() * 9)) * T;
  }
  return out;
}

export default function SpotAndDensity() {
  const [fid, setFid] = useState<DiscFormat['id']>('cd');
  const f = DISC_FORMATS.find((d) => d.id === fid)!;
  const [lambda, setLambda] = useState(f.lambdaNm);
  const [na, setNa] = useState(f.na);

  const choose = (id: DiscFormat['id']) => {
    const d = DISC_FORMATS.find((x) => x.id === id)!;
    setFid(id);
    setLambda(d.lambdaNm);
    setNa(d.na);
  };

  const spot = spotDiameterUm(lambda, na);
  const pw = pitWidthUm(f.pitchUm);
  const crosstalk = spot / 2 > f.pitchUm - pw / 2;

  const tracks = useMemo(() => {
    const n = Math.ceil(H / SCALE / 2 / f.pitchUm) + 1;
    const out: { k: number; y: number; pits: { x: number; len: number }[] }[] = [];
    for (let k = -n; k <= n; k++) out.push({ k, y: CYp + k * f.pitchUm * SCALE, pits: trackPits(f, k) });
    return out;
  }, [f]);

  const spotColor = crosstalk ? VIZ_COLORS[1] : VIZ_COLORS[0];

  return (
    <VizCard
      id="cd-dvd"
      title="CD, DVD, Blu-ray — plamka lasera a gęstość zapisu"
      source="Podręcznik, rozdz. 8.2–8.3, rys. 8.13"
      intro={
        <>
          Im krótsza fala i im <b className="text-txt">wyższa apertura numeryczna</b> soczewki, tym mniejsza plamka
          (∝ λ/NA). DVD ma ścieżki co 0,74 µm i pity od 0,400 µm, więc potrzebuje lasera 635–650 nm i soczewki
          o większej zdolności skupiania; Blu-ray używa niebieskiego lasera 405 nm. Wszystkie formaty są narysowane
          w tej samej skali. Spróbuj odczytać DVD laserem z CD (780 nm).
        </>
      }
    >
      <VizControls>
        <div className="flex flex-col gap-1">
          <span>Nośnik</span>
          <VizToggle label="Nośnik" value={fid} onChange={choose} options={DISC_FORMATS.map((d) => ({ value: d.id, label: d.name }))} />
        </div>
        <VizSlider label="Długość fali λ" value={lambda} min={400} max={800} step={5} onChange={setLambda} display={`${lambda} nm`} />
        <VizSlider label="Apertura numeryczna NA" value={na} min={0.3} max={0.9} step={0.01} onChange={setNa} display={fmt(na, 2)} />
      </VizControls>

      <VizLegend
        items={[
          { name: `Pity (${f.name})`, color: VIZ_AXIS.text },
          { name: crosstalk ? 'Plamka — obejmuje sąsiednią ścieżkę' : 'Plamka lasera', color: spotColor },
        ]}
      />

      <VizFigure caption={`Widok z góry, skala: 1 µm = ${SCALE} jednostek rysunku. Kreska skali u dołu = 1 µm.`}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[640px] h-auto" role="img" aria-label={`Ścieżki z pitami płyty ${f.name} i plamka lasera o średnicy ${fmt(spot, 2)} mikrometra`}>
          <defs>
            <clipPath id="nos-spot-clip">
              <rect x={0} y={0} width={W} height={H} />
            </clipPath>
          </defs>
          <g clipPath="url(#nos-spot-clip)">
            {tracks.map((t) => (
              <g key={t.k}>
                <line x1={0} x2={W} y1={t.y} y2={t.y} stroke={VIZ_AXIS.grid} strokeWidth={1} strokeDasharray="2 4" />
                {t.pits.map((p, i) => (
                  <rect
                    key={i}
                    x={CXp + p.x * SCALE}
                    y={t.y - (pw * SCALE) / 2}
                    width={p.len * SCALE}
                    height={pw * SCALE}
                    rx={(pw * SCALE) / 2}
                    fill={VIZ_AXIS.text}
                    fillOpacity={0.55}
                  />
                ))}
              </g>
            ))}
            <circle cx={CXp} cy={CYp} r={(spot * SCALE) / 2} fill={spotColor} fillOpacity={0.22} stroke={spotColor} strokeWidth={2} />
            <circle cx={CXp} cy={CYp} r={2.5} fill={spotColor} />
          </g>

          {/* wymiar: odstęp ścieżek */}
          <g>
            <line x1={W - 40} x2={W - 40} y1={CYp} y2={CYp + f.pitchUm * SCALE} stroke={VIZ_AXIS.strong} strokeWidth={1.5} />
            <line x1={W - 46} x2={W - 34} y1={CYp} y2={CYp} stroke={VIZ_AXIS.strong} strokeWidth={1.5} />
            <line x1={W - 46} x2={W - 34} y1={CYp + f.pitchUm * SCALE} y2={CYp + f.pitchUm * SCALE} stroke={VIZ_AXIS.strong} strokeWidth={1.5} />
            <text x={W - 48} y={CYp + (f.pitchUm * SCALE) / 2 + 4} textAnchor="end" fontSize={12} fill={VIZ_AXIS.strong} stroke={VIZ_AXIS.surface} strokeWidth={4} paintOrder="stroke">
              {fmt(f.pitchUm, 2)} µm
            </text>
          </g>
          {/* skala 1 µm */}
          <line x1={16} x2={16 + SCALE} y1={H - 14} y2={H - 14} stroke={VIZ_AXIS.strong} strokeWidth={2} />
          <text x={16 + SCALE / 2} y={H - 20} textAnchor="middle" fontSize={11} fill={VIZ_AXIS.strong} stroke={VIZ_AXIS.surface} strokeWidth={4} paintOrder="stroke">
            1 µm
          </text>
          <text x={CXp} y={CYp - (spot * SCALE) / 2 - 8} textAnchor="middle" fontSize={12} fill={VIZ_AXIS.strong} stroke={VIZ_AXIS.surface} strokeWidth={4} paintOrder="stroke">
            ⌀ {fmt(spot, 2)} µm
          </text>
        </svg>
      </VizFigure>

      <VizReadout
        head={['', 'λ', 'NA', 'Plamka ⌀', 'Odstęp ścieżek', 'Min. długość pitu', 'Gęstość (CD = 1)']}
        rows={[
          [
            <b>Twoje ustawienia ({f.name})</b>,
            <span className="font-mono">{lambda} nm</span>,
            <span className="font-mono">{fmt(na, 2)}</span>,
            <span className="font-mono">{fmt(spot, 2)} µm</span>,
            <span className="font-mono">{fmt(f.pitchUm, 2)} µm</span>,
            <span className="font-mono">{fmt(f.minPitUm, 3)} µm</span>,
            <span className="font-mono">{fmt(relativeDensity(f.pitchUm, f.minPitUm), 1)}×</span>,
          ],
          ...DISC_FORMATS.map((d) => [
            <>{d.name}{d.fromBook ? '' : ' *'}</>,
            <span className="font-mono">{d.lambdaNm} nm</span>,
            <span className="font-mono">{fmt(d.na, 2)} *</span>,
            <span className="font-mono">{fmt(spotDiameterUm(d.lambdaNm, d.na), 2)} µm</span>,
            <span className="font-mono">{fmt(d.pitchUm, 2)} µm</span>,
            <span className="font-mono">{fmt(d.minPitUm, 3)} µm</span>,
            <span className="font-mono">{fmt(relativeDensity(d.pitchUm, d.minPitUm), 1)}×</span>,
          ]),
        ]}
      />
      <p className="text-[15px] mt-3 mb-0">
        {crosstalk
          ? 'Plamka jest za duża: obejmuje pity sąsiedniej ścieżki (przesłuch) — odczyt tej płyty jest niemożliwy.'
          : 'Plamka mieści się między sąsiednimi ścieżkami — odczyt możliwy.'}
      </p>

      <VizNote>
        Z podręcznika: CD — 780 nm, plamka 1,7 µm, ścieżki co 1,6 µm, min. pit 0,833 µm; DVD — 635–650 nm, 0,74 µm,
        0,400 µm, pojemność 4,7–17 GB; Blu-ray — 405 nm, do 400 GB. Plamkę liczono jako 1,7 µm · (λ/780 nm) · (0,45/NA).
        * Wartości NA oraz geometria Blu-ray (0,32 µm, 0,149 µm) nie występują w podręczniku — to typowe dane
        standardów, dodane dla porównania. Gęstość liczona tylko z geometrii pitów (bez kodowania i warstw).
      </VizNote>
    </VizCard>
  );
}
