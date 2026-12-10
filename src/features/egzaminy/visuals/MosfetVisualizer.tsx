import React, { useId, useState } from 'react';
import { VIZ_AXIS, VIZ_COLORS } from '@/features/wizualizacje/ui';
import { VisualizerTabs } from './InteractiveVisualizerWrapper';

export default function MosfetVisualizer() {
  const uid = useId();
  const [activeTab, setActiveTab] = useState<'structure' | 'characteristics'>('structure');

  // Structure state: 1 to 4 corresponding to Figures 7.4, 7.5, 7.6, 7.7
  const [structureState, setStructureState] = useState<1 | 2 | 3 | 4>(3);

  // Characteristic controls
  const [selectedUgsIndex, setSelectedUgsIndex] = useState<number>(3); // 0..4
  const [sliderUds, setSliderUds] = useState<number>(3.5); // V

  const ugsValues = [
    { label: 'UGS = 0 V (UGS < UT)', ugs: 0, ut: 1.0 },
    { label: 'UGS1 = 2,0 V', ugs: 2.0, ut: 1.0 },
    { label: 'UGS2 = 3,0 V', ugs: 3.0, ut: 1.0 },
    { label: 'UGS3 = 4,0 V', ugs: 4.0, ut: 1.0 },
    { label: 'UGS4 = 5,0 V', ugs: 5.0, ut: 1.0 },
  ];

  const currentUgs = ugsValues[selectedUgsIndex];
  const uSat = Math.max(0, currentUgs.ugs - currentUgs.ut);
  const isSaturated = sliderUds >= uSat;
  const isCutoff = currentUgs.ugs <= currentUgs.ut;

  // Calculate Drain Current ID (quadratic model for visualization)
  // ID = K * [2(UGS - UT)UDS - UDS^2] in linear
  // ID = K * (UGS - UT)^2 in saturation
  const K = 0.8; // mA/V^2
  let currentId = 0;
  if (!isCutoff) {
    if (sliderUds < uSat) {
      currentId = K * (2 * (currentUgs.ugs - currentUgs.ut) * sliderUds - sliderUds * sliderUds);
    } else {
      currentId = K * Math.pow(currentUgs.ugs - currentUgs.ut, 2);
    }
  }

  // Structure states info
  const structureInfo = {
    1: {
      title: 'Rysunek 7.4. Przekrój tranzystora MOSFET: UGS = 0, UDS = 0',
      desc: 'Brak polaryzacji bramki. Brak kanału inwersyjnego pod tlenkiem. Między źródłem (N+) a drenem (N+) znajdują się dwa przeciwsobne złącza P-N w podłożu P — element nie przewodzi prądu.',
      channelType: 'none',
      currentFlow: false,
    },
    2: {
      title: 'Rysunek 7.5. Przekrój tranzystora MOSFET: UGS > UT, UDS = 0',
      desc: 'Polaryzacja bramki dodatnia (UGS > UT), dren na potencjale zerowym. Pole elektryczne bramki przyciąga elektrony pod warstwę tlenku SiO2, tworząc jednolitą warstwę inwersyjną (kanał przewodzący typu N). Brak napięcia UDS oznacza brak przepływu prądu.',
      channelType: 'uniform',
      currentFlow: false,
    },
    3: {
      title: 'Rysunek 7.6. Przekrój tranzystora MOSFET: UGS > UT, UDS > 0 (Obszar liniowy)',
      desc: 'Przyłożenie dodatniego napięcia drenu UDS wymusza przepływ elektronów ze źródła do drenu (prąd ID). Przy małym UDS spadek napięcia wzdłuż kanału jest niewielki, kanał pozostaje otwarty na całej długości — zachowuje się jak rezystor omowy.',
      channelType: 'tapered',
      currentFlow: true,
    },
    4: {
      title: 'Rysunek 7.7. Przekrój tranzystora MOSFET: UDS >= UGS - UT (Zjawisko pinch-off)',
      desc: 'Przy dużym napięciu drenu (UDS >= UGS - UT) różnica potencjałów między bramką a kanałem przy drenie spada poniżej napięcia progowego UT. Następuje zwężenie i odcięcie kanału (pinch-off). Elektrony są wciągane przez silne pole zaporowe drenu, a prąd ID osiąga stałą wartość nasycenia.',
      channelType: 'pinched',
      currentFlow: true,
    },
  };

  return (
    <div className="viz-root rounded-2xl border border-line bg-linear-to-b from-panel via-ink2/95 to-panel2/70 p-4 sm:p-6 shadow-xl">
      {/* Top Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-line/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber" />
            <h4 className="font-mono text-[15px] sm:text-[16px] font-bold uppercase tracking-wider text-amber">
              Tranzystor Polowy MOSFET: Rysunki 7.4 – 7.8 z podręcznika
            </h4>
          </div>
          <p className="text-[15px] text-muted mt-0.5">
            Interaktywna analiza przekroju struktury, indukcji kanału i charakterystyk wyjściowych
          </p>
        </div>

        {/* Tab switcher */}
        <VisualizerTabs
          label="Widok wizualizacji MOSFET"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: 'structure', label: 'Rys. 7.4–7.7: Przekrój struktury', tabId: `${uid}-tab-structure`, panelId: `${uid}-panel-structure` },
            { id: 'characteristics', label: 'Rys. 7.8: Charakterystyka Id(Uds)', tabId: `${uid}-tab-characteristics`, panelId: `${uid}-panel-characteristics` },
          ]}
        />
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PRZEKRÓJ STRUKTURY MOSFET (RYSUNKI 7.4 - 7.7)                      */}
      {/* ========================================================================= */}
      {activeTab === 'structure' && (
        <div role="tabpanel" id={`${uid}-panel-structure`} aria-labelledby={`${uid}-tab-structure`}>
          {/* 4 State Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            {[1, 2, 3, 4].map(st => (
              <button
                key={st}
                type="button"
                aria-pressed={structureState === st}
                onClick={() => setStructureState(st as 1 | 2 | 3 | 4)}
                className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  structureState === st
                    ? 'bg-amber/15 border-amber text-amber shadow-sm'
                    : 'bg-ink/60 border-line/70 text-muted hover:text-txt hover:border-line'
                }`}
              >
                <div className="font-mono text-[13px] font-bold">Stan {st} (Rys. 7.{st + 3})</div>
                <div className="text-[13px] truncate mt-0.5">
                  {st === 1 && 'UGS=0, UDS=0'}
                  {st === 2 && 'UGS>UT, UDS=0'}
                  {st === 3 && 'UGS>UT, UDS>0'}
                  {st === 4 && 'Pinch-off (Nasycenie)'}
                </div>
              </button>
            ))}
          </div>

          {/* SVG Cross-Section Illustration */}
          <div className="relative w-full overflow-x-auto rounded-xl border border-line/70 bg-panel p-3 sm:p-5 shadow-inner">
            <svg
              viewBox="0 0 760 380"
              className="w-full min-w-[680px] h-auto select-none font-sans"
              role="img"
              aria-label="Przekrój tranzystora MOSFET"
            >
              {/* P-type Substrate Base */}
              <rect x="70" y="110" width="620" height="230" rx="10" fill="var(--color-ink2)" stroke={VIZ_AXIS.grid} strokeWidth="2" />
              <text x="380" y="270" fill={VIZ_AXIS.strong} fontSize="16" fontWeight="bold" textAnchor="middle" letterSpacing="0.05em">
                Podłoże typu P (P-substrate)
              </text>
              <text x="380" y="295" fill={VIZ_AXIS.text} fontSize="12" textAnchor="middle">
                Większościowe dziury (h+), mniejszościowe elektrony (e-)
              </text>

              {/* Source N+ Island */}
              <rect x="110" y="110" width="130" height="95" rx="6" fill={VIZ_COLORS[0]} fillOpacity="0.22" stroke={VIZ_COLORS[0]} strokeWidth="2" />
              <text x="175" y="155" fill={VIZ_AXIS.strong} fontSize="16" fontWeight="bold" textAnchor="middle">
                Źródło (S)
              </text>
              <text x="175" y="178" fill={VIZ_COLORS[0]} fontSize="13" fontWeight="bold" textAnchor="middle">
                Obszar N+
              </text>

              {/* Drain N+ Island */}
              <rect x="520" y="110" width="130" height="95" rx="6" fill={VIZ_COLORS[0]} fillOpacity="0.22" stroke={VIZ_COLORS[0]} strokeWidth="2" />
              <text x="585" y="155" fill={VIZ_AXIS.strong} fontSize="16" fontWeight="bold" textAnchor="middle">
                Dren (D)
              </text>
              <text x="585" y="178" fill={VIZ_COLORS[0]} fontSize="13" fontWeight="bold" textAnchor="middle">
                Obszar N+
              </text>

              {/* SiO2 Dielectric Oxide Layer */}
              <rect x="235" y="95" width="290" height="18" rx="3" fill={VIZ_AXIS.grid} stroke={VIZ_AXIS.text} strokeWidth="1.5" />
              <text x="380" y="108" fill={VIZ_AXIS.strong} fontSize="11" fontWeight="bold" textAnchor="middle" letterSpacing="0.05em">
                Izolator tlenkowy SiO₂
              </text>

              {/* Metal Gate Electrode (Bramka G) */}
              <rect x="250" y="55" width="260" height="40" rx="5" fill={VIZ_COLORS[3]} fillOpacity="0.28" stroke={VIZ_COLORS[3]} strokeWidth="2" />
              <text x="380" y="80" fill={VIZ_AXIS.strong} fontSize="15" fontWeight="bold" textAnchor="middle">
                Bramka (G) – Metal
              </text>

              {/* Gate Terminal Lead */}
              <line x1="380" y1="55" x2="380" y2="18" stroke={VIZ_COLORS[3]} strokeWidth="3" />
              <circle cx="380" cy="18" r="4" fill={VIZ_COLORS[3]} />
              <text x="395" y="24" fill={VIZ_COLORS[3]} fontSize="13" fontWeight="bold">
                G {structureState > 1 ? '(+UGS)' : '(UGS=0)'}
              </text>

              {/* Source Terminal Lead */}
              <line x1="175" y1="110" x2="175" y2="28" stroke={VIZ_COLORS[0]} strokeWidth="3" />
              <circle cx="175" cy="28" r="4" fill={VIZ_COLORS[0]} />
              <text x="145" y="24" fill={VIZ_COLORS[0]} fontSize="13" fontWeight="bold">
                S (0 V)
              </text>

              {/* Drain Terminal Lead */}
              <line x1="585" y1="110" x2="585" y2="28" stroke={VIZ_COLORS[0]} strokeWidth="3" />
              <circle cx="585" cy="28" r="4" fill={VIZ_COLORS[0]} />
              <text x="600" y="24" fill={VIZ_COLORS[0]} fontSize="13" fontWeight="bold">
                D {structureState >= 3 ? '(+UDS)' : '(UDS=0)'}
              </text>

              {/* ==================== INVERSION CHANNEL REGION ==================== */}
              {/* State 1: No channel */}
              {structureState === 1 && (
                <g>
                  <text x="380" y="145" fill={VIZ_COLORS[1]} fontSize="13" fontWeight="bold" textAnchor="middle">
                    ✕ Brak kanału inwersyjnego (prąd ID = 0)
                  </text>
                  <text x="380" y="165" fill={VIZ_AXIS.text} fontSize="11" textAnchor="middle">
                    Dwa przeciwsobne złącza zaporowe P-N
                  </text>
                </g>
              )}

              {/* State 2: Uniform Channel Ugs > Ut, Uds = 0 */}
              {structureState === 2 && (
                <g>
                  <rect x="238" y="112" width="284" height="20" rx="3" fill={VIZ_COLORS[0]} fillOpacity="0.32" stroke={VIZ_COLORS[0]} strokeWidth="1.5" />
                  <text x="380" y="126" fill={VIZ_AXIS.strong} fontSize="11" fontWeight="bold" textAnchor="middle">
                    Jednolita warstwa inwersyjna (kanał N)
                  </text>
                  {[260, 290, 320, 350, 380, 410, 440, 470, 500].map(x => (
                    <g key={x}>
                      <text x={x} y={90} fill={VIZ_COLORS[3]} fontSize="11" fontWeight="bold" textAnchor="middle">+</text>
                      <circle cx={x} cy={122} r="3" fill={VIZ_COLORS[0]} />
                    </g>
                  ))}
                </g>
              )}

              {/* State 3: Tapered channel Ugs > Ut, Uds > 0 (Linear area) */}
              {structureState === 3 && (
                <g>
                  <polygon points="238,112 522,112 522,124 238,134" fill={VIZ_COLORS[0]} fillOpacity="0.32" stroke={VIZ_COLORS[0]} strokeWidth="1.5" />
                  <text x="380" y="125" fill={VIZ_AXIS.strong} fontSize="11" fontWeight="bold" textAnchor="middle">
                    Kanał przewodzący w obszarze liniowym (omowym)
                  </text>

                  {[270, 330, 390, 450, 490].map(x => (
                    <g key={x}>
                      <polygon points={`${x + 8},120 ${x},116 ${x},124`} fill={VIZ_AXIS.strong} />
                      <line x1={x - 14} y1={120} x2={x + 4} y2={120} stroke={VIZ_AXIS.strong} strokeWidth="2" strokeDasharray="3 2" />
                    </g>
                  ))}
                  <text x="380" y="152" fill={VIZ_COLORS[0]} fontSize="12.5" fontWeight="bold" textAnchor="middle">
                    Przepływ elektronów: S ➔ D (Prąd konwencjonalny ID: D ➔ S)
                  </text>
                </g>
              )}

              {/* State 4: Pinched channel (Pinch-off / Nasycenie) */}
              {structureState === 4 && (
                <g>
                  <polygon points="238,112 470,112 470,113 238,136" fill={VIZ_COLORS[0]} fillOpacity="0.35" stroke={VIZ_COLORS[0]} strokeWidth="1.5" />
                  <ellipse cx="495" cy="118" rx="26" ry="16" fill={VIZ_COLORS[1]} fillOpacity="0.2" stroke={VIZ_COLORS[1]} strokeWidth="1.5" strokeDasharray="4 3" />
                  <text x="495" y="103" fill={VIZ_COLORS[1]} fontSize="11" fontWeight="bold" textAnchor="middle">
                    Pinch-off
                  </text>
                  <text x="330" y="125" fill={VIZ_AXIS.strong} fontSize="11" fontWeight="bold" textAnchor="middle">
                    Zwężony kanał
                  </text>

                  <polygon points="518,118 506,114 506,122" fill={VIZ_COLORS[1]} />
                  <line x1="472" y1="118" x2="512" y2="118" stroke={VIZ_COLORS[1]} strokeWidth="2" />
                  <text x="380" y="160" fill={VIZ_COLORS[3]} fontSize="12.5" fontWeight="bold" textAnchor="middle">
                    Pole zaporowe wciąga elektrony przez warstwę zaporową ➔ Prąd nasycony ID = const
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Description banner */}
          <div className="mt-3 p-3.5 rounded-xl bg-ink2/80 border border-line/60">
            <h5 className="font-mono text-[15px] font-bold text-amber">
              {structureInfo[structureState].title}
            </h5>
            <p className="text-[15px] text-txt/90 mt-1 leading-relaxed">
              {structureInfo[structureState].desc}
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: RODZINA CHARAKTERYSTYK WYJŚCIOWYCH (RYSUNEK 7.8)                   */}
      {/* ========================================================================= */}
      {activeTab === 'characteristics' && (
        <div role="tabpanel" id={`${uid}-panel-characteristics`} aria-labelledby={`${uid}-tab-characteristics`}>
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 p-2.5 rounded-xl bg-ink2/60 border border-line/50">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-muted text-[14px]">Krzywa UGS:</span>
              <div className="flex gap-1.5 flex-wrap">
                {ugsValues.map((u, idx) => (
                  <button
                    key={u.label}
                    type="button"
                    aria-pressed={selectedUgsIndex === idx}
                    onClick={() => setSelectedUgsIndex(idx)}
                    className={`font-mono text-[13px] px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                      selectedUgsIndex === idx
                        ? 'bg-amber/20 border-amber text-amber font-bold'
                        : 'bg-ink border-line/60 text-muted hover:text-txt'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2">
              <span className="font-mono text-muted text-[14px]">Napięcie UDS:</span>
              <input
                type="range"
                min="0"
                max="8"
                step="0.1"
                value={sliderUds}
                onChange={e => setSliderUds(parseFloat(e.target.value))}
                className="viz-range !w-28 cursor-pointer"
              />
              <span className="font-mono text-amber text-[14px] w-12 font-bold">
                {sliderUds.toFixed(1)} V
              </span>
            </label>
          </div>

          {/* SVG Characteristic Chart */}
          <div className="relative w-full overflow-x-auto rounded-xl border border-line/70 bg-panel p-3 sm:p-5 shadow-inner">
            <svg
              viewBox="0 0 760 380"
              className="w-full min-w-[680px] h-auto select-none font-sans"
              role="img"
              aria-label="Charakterystyka wyjściowa tranzystora MOSFET"
            >
              {/* Path of saturation boundary */}
              <path
                d="M 110 310 Q 255 270 400 100"
                fill="none"
                stroke={VIZ_COLORS[0]}
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text x="350" y="85" fill={VIZ_COLORS[0]} fontSize="12" fontWeight="bold" textAnchor="end">
                UDS = UGS - UT (Granica nasycenia)
              </text>

              {/* Area Labels */}
              <text x="210" y="240" fill={VIZ_AXIS.text} fontSize="13" fontWeight="bold" textAnchor="middle">
                Obszar omowy (liniowy)
              </text>
              <text x="520" y="240" fill={VIZ_AXIS.text} fontSize="13" fontWeight="bold" textAnchor="middle">
                Obszar nasycenia (prąd stały)
              </text>

              {/* Axes */}
              <line x1="110" y1="310" x2="710" y2="310" stroke={VIZ_AXIS.text} strokeWidth="2" />
              <polygon points="718,310 706,305 706,315" fill={VIZ_AXIS.text} />
              <text x="715" y="330" fill={VIZ_AXIS.text} fontSize="13" fontWeight="bold">
                UDS [V]
              </text>

              <line x1="110" y1="310" x2="110" y2="40" stroke={VIZ_AXIS.text} strokeWidth="2" />
              <polygon points="110,32 105,44 115,44" fill={VIZ_AXIS.text} />
              <text x="110" y="26" fill={VIZ_AXIS.text} fontSize="13" fontWeight="bold" textAnchor="middle">
                ID [mA]
              </text>

              {/* Axis Ticks */}
              {[0, 2, 4, 6, 8].map(v => {
                const x = 110 + (v / 8) * 580;
                return (
                  <g key={v}>
                    <line x1={x} y1="310" x2={x} y2="316" stroke={VIZ_AXIS.text} strokeWidth="1.5" />
                    <text x={x} y="330" fill={VIZ_AXIS.text} fontSize="11" textAnchor="middle" className="font-mono">
                      {v}
                    </text>
                  </g>
                );
              })}

              {/* Curves for UGS1 to UGS4 */}
              {[
                { label: 'UGS1 = 2,0 V', ugs: 2.0, color: VIZ_COLORS[4] },
                { label: 'UGS2 = 3,0 V', ugs: 3.0, color: VIZ_COLORS[0] },
                { label: 'UGS3 = 4,0 V', ugs: 4.0, color: VIZ_COLORS[2] },
                { label: 'UGS4 = 5,0 V', ugs: 5.0, color: VIZ_COLORS[3] },
              ].map((c, idx) => {
                const ut = 1.0;
                const usat = c.ugs - ut;
                const idSat = K * Math.pow(usat, 2);

                const xSat = 110 + (usat / 8) * 580;
                const ySat = 310 - (idSat / 14) * 250;
                const xEnd = 110 + 580;

                const isSelected = selectedUgsIndex === idx + 1;

                const d = `M 110 310 Q ${110 + (xSat - 110) * 0.55} ${ySat + 15} ${xSat} ${ySat} L ${xEnd} ${ySat}`;

                return (
                  <g key={c.label}>
                    <path
                      d={d}
                      fill="none"
                      stroke={c.color}
                      strokeWidth={isSelected ? 3.5 : 1.8}
                      opacity={isSelected ? 1 : 0.45}
                    />
                    <text
                      x={xEnd + 8}
                      y={ySat + 4}
                      fill={c.color}
                      fontSize="11.5"
                      fontWeight="bold"
                      opacity={isSelected ? 1 : 0.75}
                    >
                      {c.label}
                    </text>
                  </g>
                );
              })}

              {/* UGS = 0 curve on axis */}
              <line x1="110" y1="310" x2="690" y2="310" stroke={VIZ_AXIS.text} strokeWidth={selectedUgsIndex === 0 ? 3 : 1.5} />
              <text x="698" y="314" fill={VIZ_AXIS.text} fontSize="11" fontWeight="bold">
                UGS = 0 V
              </text>

              {/* Operating Point Indicator */}
              {!isCutoff && (
                <g>
                  {(() => {
                    const cx = 110 + (sliderUds / 8) * 580;
                    const cy = 310 - (currentId / 14) * 250;
                    return (
                      <>
                        <line x1={cx} y1="310" x2={cx} y2={cy} stroke="var(--color-amber)" strokeWidth="1.2" strokeDasharray="3 3" />
                        <line x1="110" y1={cy} x2={cx} y2={cy} stroke="var(--color-amber)" strokeWidth="1.2" strokeDasharray="3 3" />
                        <circle cx={cx} cy={cy} r="6" fill="var(--color-amber)" stroke={VIZ_AXIS.surface} strokeWidth="2" />
                        <rect x={cx + 10} y={cy - 28} width="110" height="24" rx="4" fill={VIZ_AXIS.surface} stroke="var(--color-amber)" strokeWidth="1.2" />
                        <text x={cx + 65} y={cy - 12} fill="var(--color-amber)" fontSize="11" fontWeight="bold" textAnchor="middle">
                          ID = {currentId.toFixed(2)} mA
                        </text>
                      </>
                    );
                  })()}
                </g>
              )}
            </svg>
          </div>

          {/* Operating Point Diagnostic Badge */}
          <div className="mt-3 p-3.5 rounded-xl bg-ink2/80 border border-line/60 flex flex-wrap items-center justify-between gap-3 text-[15px]">
            <div>
              <span className="font-mono text-muted">Aktualny punkt pracy: </span>
              <span className="font-mono text-txt font-bold">
                UGS = {currentUgs.ugs.toFixed(1)} V, UDS = {sliderUds.toFixed(1)} V ➔ ID = {currentId.toFixed(2)} mA
              </span>
            </div>
            <div>
              <span className="font-mono text-muted">Obszar pracy tranzystora: </span>
              <span className={`font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                isCutoff
                  ? 'bg-red/15 text-red border-red/40'
                  : isSaturated
                  ? 'bg-green/15 text-green border-green/40'
                  : 'bg-blue/15 text-blue border-blue/40'
              }`}>
                {isCutoff ? 'Zatkanie (UGS < UT)' : isSaturated ? 'Nasycenie (Pinch-off, prąd stały)' : 'Liniowy (Omowy)'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
