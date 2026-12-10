import React, { useId, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS } from '@/features/wizualizacje/ui';
import { VisualizerTabs } from './InteractiveVisualizerWrapper';

export default function BjtCharacteristicsVisualizer() {
  const uid = useId();
  const [activeTab, setActiveTab] = useState<'iv' | 'potential'>('iv');
  const [potentialState, setPotentialState] = useState<'a' | 'b' | 'c'>('c');
  const [selectedIbIndex, setSelectedIbIndex] = useState<number>(3); // 0..4
  const [sliderUce, setSliderUce] = useState<number>(4.5); // V

  // Curve parameters for Rysunek 7.3b
  const ibLabels = ['IB = 0 mA', '1 (IB1)', '2 (IB2)', '3 (IB3)', '4 (IB4)'];

  return (
    <div className="viz-root my-6 rounded-2xl border border-line bg-linear-to-b from-panel via-ink2/95 to-panel2/70 p-4 sm:p-6 shadow-xl">
      {/* Header with Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-line/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber" />
            <h4 className="font-mono text-[15px] sm:text-[16px] font-bold uppercase tracking-wider text-amber">
              Tranzystor Bipolarny (BJT): Rysunki 7.2 i 7.3 z podręcznika
            </h4>
          </div>
          <p className="text-[15px] text-muted mt-0.5">
            Wierne odwzorowanie rysunków egzaminacyjnych: charakterystyka I-V oraz bariera potencjału („wanna”)
          </p>
        </div>

        {/* Tab Buttons */}
        <VisualizerTabs
          label="Widok wizualizacji BJT"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: 'iv', label: 'Rys. 7.3: Charakterystyka I-V', tabId: `${uid}-tab-iv`, panelId: `${uid}-panel-iv` },
            { id: 'potential', label: 'Rys. 7.2: Wanna potencjału', tabId: `${uid}-tab-potential`, panelId: `${uid}-panel-potential` },
          ]}
        />
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: CHARAKTERYSTYKA PRĄDOWO-NAPIĘCIOWA TRANZYSTORA (RYSUNEK 7.3)       */}
      {/* ========================================================================= */}
      {activeTab === 'iv' && (
        <div role="tabpanel" id={`${uid}-panel-iv`} aria-labelledby={`${uid}-tab-iv`}>
          {/* Top Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-[14px] p-2.5 rounded-xl bg-ink2/60 border border-line/50">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-muted text-[14px]">Wybierz krzywą IB:</span>
              <div className="flex flex-wrap gap-1.5">
                {ibLabels.map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    aria-pressed={selectedIbIndex === idx}
                    onClick={() => setSelectedIbIndex(idx)}
                    className={`font-mono text-[13px] px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                      selectedIbIndex === idx
                        ? 'bg-amber/20 border-amber text-amber font-bold'
                        : 'bg-ink border-line/60 text-muted hover:text-txt'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2">
              <span className="font-mono text-muted text-[14px]">Napięcie UCE:</span>
              <input
                type="range"
                min="0"
                max="8"
                step="0.1"
                value={sliderUce}
                onChange={e => setSliderUce(parseFloat(e.target.value))}
                className="viz-range !w-28 cursor-pointer"
              />
              <span className="font-mono text-amber text-[14px] w-12 font-bold">
                {sliderUce.toFixed(1)} V
              </span>
            </label>
          </div>

          {/* SVG Showing Both a) and b) Exactly Matching Rysunek 7.3 */}
          <div className="relative w-full overflow-x-auto rounded-xl border border-line/70 bg-panel p-3 sm:p-4 shadow-inner">
            <svg
              viewBox="0 0 740 330"
              className="w-full min-w-[680px] h-auto select-none font-sans"
              role="img"
              aria-label="Charakterystyka prądowo-napięciowa tranzystora bipolarnego"
            >
              {/* ------------------------------------------------------------- */}
              {/* SUBFIGURE a): IC = f(UEB) (Charakterystyka wejściowa/sterująca) */}
              {/* ------------------------------------------------------------- */}
              <g id="subfigA" transform="translate(30, 20)">
                {/* Axes */}
                {/* Y-axis: IC */}
                <line x1="40" y1="240" x2="40" y2="20" stroke={VIZ_COLORS[0]} strokeWidth="2.5" />
                <polygon points="40,12 36,22 44,22" fill={VIZ_COLORS[0]} />
                <text x="52" y="32" fill={VIZ_COLORS[0]} fontSize="14" fontStyle="italic" fontWeight="bold">
                  IC
                </text>

                {/* X-axis: UEB */}
                <line x1="40" y1="240" x2="260" y2="240" stroke={VIZ_COLORS[0]} strokeWidth="2.5" />
                <polygon points="268,240 258,236 258,244" fill={VIZ_COLORS[0]} />
                <text x="245" y="262" fill={VIZ_COLORS[0]} fontSize="13" fontStyle="italic" fontWeight="bold">
                  UEB
                </text>

                {/* Subfigure title label "a)" */}
                <text x="20" y="266" fill={VIZ_AXIS.text} fontSize="14" fontStyle="italic">
                  a)
                </text>

                {/* Grid line at origin */}
                <circle cx="40" cy="240" r="2.5" fill={VIZ_COLORS[0]} />

                {/* Exponential Diode Curve */}
                <path
                  d="M 40 240 Q 130 238, 160 215 T 205 28"
                  fill="none"
                  stroke={VIZ_COLORS[1]}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                {/* Operating point indicator on input curve */}
                {selectedIbIndex > 0 && (
                  <g>
                    {(() => {
                      const t = selectedIbIndex / 4;
                      const cx = 130 + t * 65;
                      const cy = 235 - Math.pow(t, 2.2) * 190;
                      return (
                        <>
                          <circle cx={cx} cy={cy} r="5" fill={VIZ_AXIS.surface} stroke={VIZ_COLORS[1]} strokeWidth="2.5" />
                          <text x={cx - 10} y={cy - 10} fill={VIZ_COLORS[1]} fontSize="11" fontFamily="monospace" fontWeight="bold">
                            Qwe ({ibLabels[selectedIbIndex]})
                          </text>
                        </>
                      );
                    })()}
                  </g>
                )}

                {/* Note underneath a) */}
                <text x="140" y="285" fill={VIZ_AXIS.text} fontSize="11" textAnchor="middle">
                  Wykres diodowy złącza E-B (Uprzewodzenia ≈ 0,7 V)
                </text>
              </g>

              {/* ------------------------------------------------------------- */}
              {/* SUBFIGURE b): IC = f(UCE) (Rodzina charakterystyk wyjściowych) */}
              {/* ------------------------------------------------------------- */}
              <g id="subfigB" transform="translate(320, 20)">
                {/* Axes */}
                {/* Y-axis: IC */}
                <line x1="40" y1="240" x2="40" y2="20" stroke={VIZ_COLORS[0]} strokeWidth="2.5" />
                <polygon points="40,12 36,22 44,22" fill={VIZ_COLORS[0]} />
                <text x="52" y="32" fill={VIZ_COLORS[0]} fontSize="14" fontStyle="italic" fontWeight="bold">
                  IC
                </text>

                {/* X-axis: UCE */}
                <line x1="40" y1="240" x2="350" y2="240" stroke={VIZ_COLORS[0]} strokeWidth="2.5" />
                <polygon points="358,240 348,236 348,244" fill={VIZ_COLORS[0]} />
                <text x="330" y="262" fill={VIZ_COLORS[0]} fontSize="13" fontStyle="italic" fontWeight="bold">
                  UCE
                </text>

                {/* Subfigure title label "b)" */}
                <text x="15" y="266" fill={VIZ_AXIS.text} fontSize="14" fontStyle="italic">
                  b)
                </text>

                {/* Saturation knee region subtle indicator */}
                <rect x="40" y="20" width="45" height="220" fill={VIZ_COLORS[4]} fillOpacity="0.1" />
                <text x="62" y="35" fill={VIZ_COLORS[4]} fontSize="11" textAnchor="middle" fontWeight="bold">
                  Nasycenie
                </text>

                {/* Active linear region label */}
                <text x="210" y="35" fill={VIZ_COLORS[2]} fontSize="11" textAnchor="middle" fontWeight="bold">
                  Obszar aktywny (IC ≈ const)
                </text>

                {/* Family of Output Curves (5 curves as in textbook: IB=0, 1, 2, 3, 4) */}
                {[
                  { idx: 0, y: 215, label: 'IB = 0 mA' },
                  { idx: 1, y: 170, label: '1' },
                  { idx: 2, y: 125, label: '2' },
                  { idx: 3, y: 80, label: '3' },
                  { idx: 4, y: 45, label: '4' },
                ].map(curve => (
                  <g key={curve.idx}>
                    <path
                      d={`M 40 240 Q 55 ${curve.y}, 80 ${curve.y} L 300 ${curve.y}`}
                      fill="none"
                      stroke={selectedIbIndex === curve.idx ? 'var(--color-amber)' : VIZ_COLORS[1]}
                      strokeWidth={selectedIbIndex === curve.idx ? '4' : '2.5'}
                      strokeLinecap="round"
                    />
                    <text
                      x="306"
                      y={curve.y + 4}
                      fill={selectedIbIndex === curve.idx ? 'var(--color-amber)' : VIZ_COLORS[1]}
                      fontSize="11"
                      fontWeight="bold"
                    >
                      {curve.label}
                    </text>
                  </g>
                ))}

                {/* Interactive Operating Point Q(UCE, IC) */}
                {(() => {
                  const yLevels = [215, 170, 125, 80, 45];
                  const targetY = yLevels[selectedIbIndex];
                  const qx = 40 + (sliderUce / 8) * 260;
                  let qy = targetY;
                  if (sliderUce < 0.8) {
                    const frac = sliderUce / 0.8;
                    qy = 240 - frac * (240 - targetY);
                  }
                  return (
                    <g>
                      <line x1={qx} y1={qy} x2={qx} y2="240" stroke="var(--color-amber)" strokeDasharray="3 3" strokeWidth="1.5" />
                      <line x1="40" y1={qy} x2={qx} y2={qy} stroke="var(--color-amber)" strokeDasharray="3 3" strokeWidth="1.5" />
                      <circle cx={qx} cy={qy} r="6" fill="var(--color-amber)" stroke={VIZ_AXIS.surface} strokeWidth="2" />
                      <text x={qx + 8} y={qy - 8} fill="var(--color-amber)" fontSize="11" fontFamily="monospace" fontWeight="bold">
                        Q (UCE={sliderUce.toFixed(1)}V)
                      </text>
                    </g>
                  );
                })()}

                {/* Note underneath b) */}
                <text x="190" y="285" fill={VIZ_AXIS.text} fontSize="11" textAnchor="middle">
                  Krzywe wyjściowe: strome nasycenie przy małym UCE i płaskie plateau aktywne
                </text>
              </g>
            </svg>
          </div>

          {/* Description of Rysunek 7.3 */}
          <div className="mt-4 p-4 rounded-xl border border-line/60 bg-ink2/70 text-[15px] text-muted leading-relaxed">
            <h5 className="font-mono text-txt font-bold text-[15px] mb-1">
              Interpretacja fizyczna wykresu Rysunek 7.3 (egzamin):
            </h5>
            <ul className="list-disc list-inside space-y-1.5 mt-2">
              <li>
                <b className="text-txt">Wykres a)</b> przedstawia złącze emiter–baza spolaryzowane w kierunku przewodzenia jako klasyczną charakterystykę diodową. Prąd emitera i kolektora rośnie wykładniczo dopiero po przekroczeniu napięcia progowego <b>U_EB ≈ 0,7 V</b>.
              </li>
              <li>
                <b className="text-txt">Wykres b)</b> przedstawia rodzinę charakterystyk wyjściowych <b>IC = f(UCE)</b> dla stałych prądów bazy (IB = 0, 1, 2, 3, 4).
              </li>
              <li>
                <b className="text-amber">Obszar nasycenia (początkowy kolanko)</b>: przy niskim napięciu UCE złącze kolektorowe nie jest jeszcze dostatecznie spolaryzowane zaporowo, więc prąd IC gwałtownie zależy od napięcia kolektora.
              </li>
              <li>
                <b className="text-green">Obszar aktywny (płaski przebieg)</b>: po osiągnięciu odpowiedniego napięcia UCE prąd kolektora staje się niemal całkowicie niezależny od UCE i zależy wyłącznie od prądu wstrzykiwanego przez bazę (<b>IC = β · IB = const</b>).
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ROZKŁAD POTENCJAŁU W ZŁĄCZU P-N-P – WANNA (RYSUNEK 7.2)            */}
      {/* ========================================================================= */}
      {activeTab === 'potential' && (
        <div role="tabpanel" id={`${uid}-panel-potential`} aria-labelledby={`${uid}-tab-potential`}>
          {/* Controls: Mode A, B, C */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-[14px] p-2.5 rounded-xl bg-ink2/60 border border-line/50">
            <span className="font-mono text-muted text-[14px]">Stan polaryzacji złącza p-n-p:</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={potentialState === 'a'}
                onClick={() => setPotentialState('a')}
                className={`font-mono text-[13px] px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  potentialState === 'a'
                    ? 'bg-amber/20 border-amber text-amber font-bold'
                    : 'bg-ink border-line/60 text-muted hover:text-txt'
                }`}
              >
                a) Bez polaryzacji (równowaga)
              </button>
              <button
                type="button"
                aria-pressed={potentialState === 'b'}
                onClick={() => setPotentialState('b')}
                className={`font-mono text-[13px] px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  potentialState === 'b'
                    ? 'bg-amber/20 border-amber text-amber font-bold'
                    : 'bg-ink border-line/60 text-muted hover:text-txt'
                }`}
              >
                b) Po przyłożeniu UCE
              </button>
              <button
                type="button"
                aria-pressed={potentialState === 'c'}
                onClick={() => setPotentialState('c')}
                className={`font-mono text-[13px] px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  potentialState === 'c'
                    ? 'bg-amber/20 border-amber text-amber font-bold'
                    : 'bg-ink border-line/60 text-muted hover:text-txt'
                }`}
              >
                c) Polaryzacja aktywna (UCE + UBE)
              </button>
            </div>
          </div>

          {/* SVG Potential Well matching Rysunek 7.2 */}
          <div className="relative w-full overflow-x-auto rounded-xl border border-line/70 bg-panel p-3 sm:p-4 shadow-inner">
            <svg
              viewBox="0 0 740 360"
              className="w-full min-w-[680px] h-auto select-none font-sans"
              role="img"
              aria-label="Charakterystyka potencjału w złączu p-n-p"
            >
              {/* Top Structure Bar */}
              {/* Kolektor (p) */}
              <rect x="180" y="55" width="130" height="38" fill={VIZ_COLORS[2]} fillOpacity="0.22" stroke={VIZ_COLORS[2]} strokeWidth="1.5" />
              <text x="245" y="45" fill={VIZ_AXIS.text} fontSize="12" fontStyle="italic" textAnchor="middle">
                kolektor
              </text>
              <text x="245" y="78" fill={VIZ_AXIS.strong} fontSize="14" fontStyle="italic" fontWeight="bold" textAnchor="middle">
                p
              </text>

              {/* Baza (n) */}
              <rect x="310" y="55" width="80" height="38" fill={VIZ_COLORS[3]} fillOpacity="0.22" stroke={VIZ_COLORS[3]} strokeWidth="1.5" />
              <text x="350" y="45" fill={VIZ_AXIS.text} fontSize="12" fontStyle="italic" textAnchor="middle">
                baza
              </text>
              <text x="350" y="78" fill={VIZ_AXIS.strong} fontSize="14" fontStyle="italic" fontWeight="bold" textAnchor="middle">
                n
              </text>

              {/* Emiter (p) */}
              <rect x="390" y="55" width="130" height="38" fill={VIZ_COLORS[2]} fillOpacity="0.22" stroke={VIZ_COLORS[2]} strokeWidth="1.5" />
              <text x="455" y="45" fill={VIZ_AXIS.text} fontSize="12" fontStyle="italic" textAnchor="middle">
                emiter
              </text>
              <text x="455" y="78" fill={VIZ_AXIS.strong} fontSize="14" fontStyle="italic" fontWeight="bold" textAnchor="middle">
                p
              </text>

              {/* External Circuits matching b) and c) */}
              {potentialState !== 'a' && (
                <g id="circuitUCE">
                  <line x1="180" y1="74" x2="130" y2="74" stroke={VIZ_AXIS.text} strokeWidth="1.5" />
                  <line x1="130" y1="74" x2="130" y2="15" stroke={VIZ_AXIS.text} strokeWidth="1.5" />
                  <line x1="130" y1="15" x2="330" y2="15" stroke={VIZ_AXIS.text} strokeWidth="1.5" />

                  <line x1="330" y1="8" x2="330" y2="22" stroke={VIZ_AXIS.strong} strokeWidth="2.5" />
                  <line x1="338" y1="3" x2="338" y2="27" stroke={VIZ_AXIS.strong} strokeWidth="1.5" />
                  <text x="334" y="10" fill={VIZ_AXIS.strong} fontSize="11" fontStyle="italic" textAnchor="middle">
                    UCE
                  </text>

                  <line x1="338" y1="15" x2="570" y2="15" stroke={VIZ_AXIS.text} strokeWidth="1.5" />
                  <line x1="570" y1="15" x2="570" y2="74" stroke={VIZ_AXIS.text} strokeWidth="1.5" />
                  <line x1="570" y1="74" x2="520" y2="74" stroke={VIZ_AXIS.text} strokeWidth="1.5" />

                  <line x1="200" y1="15" x2="250" y2="15" stroke={VIZ_COLORS[0]} strokeWidth="2" />
                  <polygon points="255,15 245,11 245,19" fill={VIZ_COLORS[0]} />
                  <text x="225" y="30" fill={VIZ_COLORS[0]} fontSize="11" fontStyle="italic" fontWeight="bold">
                    IC
                  </text>
                </g>
              )}

              {potentialState === 'c' && (
                <g id="circuitUBE">
                  <line x1="350" y1="55" x2="350" y2="38" stroke={VIZ_AXIS.text} strokeWidth="1.5" />
                  <line x1="350" y1="38" x2="430" y2="38" stroke={VIZ_AXIS.text} strokeWidth="1.5" />

                  <line x1="430" y1="32" x2="430" y2="44" stroke={VIZ_AXIS.strong} strokeWidth="2.5" />
                  <line x1="436" y1="28" x2="436" y2="48" stroke={VIZ_AXIS.strong} strokeWidth="1.5" />
                  <text x="444" y="32" fill={VIZ_AXIS.strong} fontSize="11" fontStyle="italic">
                    UBE
                  </text>

                  <line x1="436" y1="38" x2="540" y2="38" stroke={VIZ_AXIS.text} strokeWidth="1.5" />
                  <line x1="540" y1="38" x2="540" y2="74" stroke={VIZ_AXIS.text} strokeWidth="1.5" />

                  <line x1="370" y1="38" x2="400" y2="38" stroke={VIZ_COLORS[3]} strokeWidth="2" />
                  <polygon points="405,38 395,34 395,42" fill={VIZ_COLORS[3]} />
                  <text x="382" y="52" fill={VIZ_COLORS[3]} fontSize="11" fontStyle="italic" fontWeight="bold">
                    IB
                  </text>
                </g>
              )}

              {/* Vertical Potential Axis */}
              <line x1="120" y1="320" x2="120" y2="110" stroke={VIZ_COLORS[0]} strokeWidth="2.5" />
              <polygon points="120,100 115,112 125,112" fill={VIZ_COLORS[0]} />
              <text x="130" y="125" fill={VIZ_COLORS[0]} fontSize="13" fontStyle="italic" fontWeight="bold">
                potencjał
              </text>

              {/* Potential Profile Curves */}
              {potentialState === 'a' && (
                <g id="profileA">
                  <path
                    d="M 130 300 L 250 300 Q 300 300 320 200 Q 350 170 380 200 Q 400 300 450 300 L 570 300"
                    fill="none"
                    stroke={VIZ_COLORS[1]}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <text x="200" y="270" fill={VIZ_COLORS[1]} fontSize="14" fontStyle="italic" fontWeight="bold">
                    Φ
                  </text>
                  <text x="500" y="270" fill={VIZ_COLORS[1]} fontSize="14" fontStyle="italic" fontWeight="bold">
                    Φ
                  </text>
                  <text x="350" y="150" fill={VIZ_COLORS[4]} fontSize="12" fontWeight="bold" textAnchor="middle">
                    Wysoka bariera dyfuzyjna (brak przepływu)
                  </text>
                  <text x="40" y="340" fill={VIZ_AXIS.text} fontSize="14" fontStyle="italic">
                    a) Bez polaryzacji (równowaga termodynamiczna)
                  </text>
                </g>
              )}

              {potentialState === 'b' && (
                <g id="profileB">
                  <path
                    d="M 130 300 L 250 300 Q 295 300 310 180 Q 345 155 375 180 Q 390 250 430 250 L 570 250"
                    fill="none"
                    stroke={VIZ_COLORS[1]}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <text x="190" y="270" fill={VIZ_COLORS[1]} fontSize="14" fontStyle="italic" fontWeight="bold">
                    Φ + UCE
                  </text>
                  <text x="500" y="235" fill={VIZ_COLORS[1]} fontSize="14" fontStyle="italic" fontWeight="bold">
                    Φ
                  </text>
                  <text x="350" y="135" fill={VIZ_COLORS[4]} fontSize="12" fontWeight="bold" textAnchor="middle">
                    Bariera E-B nadal blokuje prąd
                  </text>
                  <text x="40" y="340" fill={VIZ_AXIS.text} fontSize="14" fontStyle="italic">
                    b) Po przyłożeniu napięcia UCE (brak wysterowania bazy)
                  </text>
                </g>
              )}

              {potentialState === 'c' && (
                <g id="profileC">
                  <path
                    d="M 130 300 L 250 300 Q 295 300 310 180 Q 345 155 365 175 Q 380 220 420 220 L 570 220"
                    fill="none"
                    stroke={VIZ_COLORS[1]}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <text x="190" y="270" fill={VIZ_COLORS[1]} fontSize="14" fontStyle="italic" fontWeight="bold">
                    Φ + UCE
                  </text>
                  <text x="490" y="200" fill={VIZ_COLORS[1]} fontSize="14" fontStyle="italic" fontWeight="bold">
                    Φ - UBE
                  </text>

                  <path d="M 440 205 Q 370 170 300 240" fill="none" stroke={VIZ_COLORS[5]} strokeWidth="2.5" strokeDasharray="4 3" />
                  <polygon points="295,245 302,235 308,242" fill={VIZ_COLORS[5]} />
                  <text x="345" y="195" fill={VIZ_COLORS[5]} fontSize="11" fontWeight="bold" textAnchor="middle">
                    Wstrzykiwanie dziur (IC)
                  </text>

                  <text x="40" y="340" fill={VIZ_AXIS.text} fontSize="14" fontStyle="italic">
                    c) Złącze emiter-baza spolaryzowane w kierunku przewodzenia napięciem UBE
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Description of Rysunek 7.2 */}
          <div className="mt-4 p-4 rounded-xl border border-line/60 bg-ink2/70 text-[15px] text-muted leading-relaxed">
            <h5 className="font-mono text-txt font-bold text-[15px] mb-1">
              Opis trzech stanów z Rysunku 7.2 (tranzystor p–n–p):
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              <div className={`p-3 rounded-lg border transition-all ${potentialState === 'a' ? 'bg-amber/10 border-amber' : 'bg-ink border-line/40'}`}>
                <div className="font-bold text-txt mb-1">a) Stan równowagi (bez polaryzacji)</div>
                <div className="text-[14px]">
                  Bariera dyfuzyjna w bazie n ma pełną wysokość z obu stron. Dziury z emitera i kolektora nie mają energii by ją przekroczyć; prąd nie płynie.
                </div>
              </div>

              <div className={`p-3 rounded-lg border transition-all ${potentialState === 'b' ? 'bg-amber/10 border-amber' : 'bg-ink border-line/40'}`}>
                <div className="font-bold text-txt mb-1">b) Przyłożenie UCE</div>
                <div className="text-[14px]">
                  Złącze baza-kolektor polaryzuje się silnie zaporowo (potencjał kolektora wzrasta do Φ + UCE). Złącze emiter-baza nadal nie przewodzi, więc prąd nadal nie płynie.
                </div>
              </div>

              <div className={`p-3 rounded-lg border transition-all ${potentialState === 'c' ? 'bg-amber/10 border-amber' : 'bg-ink border-line/40'}`}>
                <div className="font-bold text-txt mb-1">c) Polaryzacja przewodzenia UBE</div>
                <div className="text-[14px]">
                  Napięcie UBE obniża barierę emiter–baza do poziomu (Φ - UBE). Dziury z emitera łatwo dyfundują do cienkiej bazy i zostają natychmiast przechwycone przez pole kolektora, tworząc prąd kolektora IC.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
