import React, { useMemo, useState } from 'react';
import { PDF_EXAMPLE_PARAMS } from './data';
import { computeLinkBudget, fmtPl, type LinkBudgetInput } from './budgetMath';
import { downloadProjectXlsx } from './xlsxGenerator';
import { projektLogger } from '@/lib/logger';

const DEFAULT_INPUT: LinkBudgetInput = {
  lengthKm: PDF_EXAMPLE_PARAMS.lengthKm,
  alphaSmf: PDF_EXAMPLE_PARAMS.alphaSmf,
  dispersionSmf: PDF_EXAMPLE_PARAMS.dispersionSmf,
  spliceEveryKm: PDF_EXAMPLE_PARAMS.spliceEveryKm,
  spliceLossDb: PDF_EXAMPLE_PARAMS.spliceLossDb,
  connectorLossDb: PDF_EXAMPLE_PARAMS.connectorLossDb,
  marginDb: PDF_EXAMPLE_PARAMS.marginDb,
  fbgLossDb: PDF_EXAMPLE_PARAMS.fbgLossDb,
  fbgConnectors: PDF_EXAMPLE_PARAMS.fbgConnectors,
  dcfLossDb: PDF_EXAMPLE_PARAMS.dcfLossDb,
  dcfConnectors: PDF_EXAMPLE_PARAMS.dcfConnectors,
  etaPercent: PDF_EXAMPLE_PARAMS.etaPercent,
  photonsPerBit: PDF_EXAMPLE_PARAMS.photonsPerBit,
  freqThz: PDF_EXAMPLE_PARAMS.freqThz,
};

interface NumberFieldProps {
  id: string;
  label: string;
  unit: string;
  value: number;
  step: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
}

function NumberField({ id, label, unit, value, step, min, max, onChange }: NumberFieldProps) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1">
      <span className="font-mono text-[13px] text-muted">
        {label} <span className="text-muted/80">[{unit}]</span>
      </span>
      <input
        id={id}
        type="number"
        value={value}
        step={step}
        min={min}
        max={max}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (!Number.isNaN(parsed)) {
            onChange(Math.min(max, Math.max(min, parsed)));
          }
        }}
        className="w-full rounded-lg border border-line bg-ink2 px-3 py-2 font-mono text-[15px] text-txt focus:border-amber focus:outline-none"
      />
    </label>
  );
}

export default function ProjectBudgetCalculator() {
  const [input, setInput] = useState<LinkBudgetInput>(DEFAULT_INPUT);
  const [routeLabel, setRouteLabel] = useState('Korycin – Grajewo');
  const [variantNumber, setVariantNumber] = useState('54');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const output = useMemo(() => computeLinkBudget(input), [input]);

  const update = <K extends keyof LinkBudgetInput>(key: K, value: LinkBudgetInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const isDefault =
    input.lengthKm === DEFAULT_INPUT.lengthKm &&
    input.alphaSmf === DEFAULT_INPUT.alphaSmf &&
    input.dispersionSmf === DEFAULT_INPUT.dispersionSmf &&
    input.spliceEveryKm === DEFAULT_INPUT.spliceEveryKm &&
    input.spliceLossDb === DEFAULT_INPUT.spliceLossDb &&
    input.connectorLossDb === DEFAULT_INPUT.connectorLossDb &&
    input.marginDb === DEFAULT_INPUT.marginDb &&
    input.fbgLossDb === DEFAULT_INPUT.fbgLossDb &&
    input.fbgConnectors === DEFAULT_INPUT.fbgConnectors &&
    input.dcfLossDb === DEFAULT_INPUT.dcfLossDb &&
    input.dcfConnectors === DEFAULT_INPUT.dcfConnectors &&
    input.etaPercent === DEFAULT_INPUT.etaPercent &&
    input.photonsPerBit === DEFAULT_INPUT.photonsPerBit &&
    input.freqThz === DEFAULT_INPUT.freqThz &&
    routeLabel === 'Korycin – Grajewo' &&
    variantNumber === '54';

  const handleReset = () => {
    setInput(DEFAULT_INPUT);
    setRouteLabel('Korycin – Grajewo');
    setVariantNumber('54');
  };

  const handleGenerateXlsx = () => {
    downloadProjectXlsx({
      ...input,
      routeLabel,
      variantNumber,
      wavelengthNm: 1550,
    });
    projektLogger.success('Wygenerowano arkusz obliczeń (.xlsx)', {
      route: routeLabel,
      lengthKm: input.lengthKm,
      splices: output.splicesCount,
    });
    setExportStatus('Wygenerowano arkusz (.xlsx) z aktywnymi formułami dla wpisanych danych.');
  };

  const handleDownloadTemplate = () => {
    downloadProjectXlsx(
      {
        ...DEFAULT_INPUT,
        routeLabel: 'Miasto A – Miasto B',
        variantNumber: '',
        wavelengthNm: 1550,
      },
      'FPTiTI_szablon_obliczen.xlsx',
    );
    projektLogger.info('Pobrano szablon arkusza (.xlsx)');
    setExportStatus('Pobrano szablon arkusza (FPTiTI_szablon_obliczen.xlsx) z gotowymi formułami.');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-panel p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-line">
          <div>
            <span className="font-mono text-[13px] uppercase tracking-wider text-amber block">
              Kalkulator i generator arkusza (.xlsx)
            </span>
            <h3 className="text-[20px] font-semibold text-txt m-0 mt-0.5">
              Wpisz parametry z tabeli projektu i wygeneruj gotowy arkusz obliczeń
            </h3>
          </div>
          {!isDefault && (
            <button
              type="button"
              onClick={handleReset}
              className="font-mono text-[13px] px-3 py-1.5 rounded-lg border border-amber/40 text-amber bg-amber/10 hover:bg-amber/20 transition-colors cursor-pointer"
            >
              Przywróć dane przykładowe
            </button>
          )}
        </div>

        {/* Opis projektu do nagłówka arkusza */}
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3 mb-4">
          <label htmlFor="calc-route" className="flex flex-col gap-1">
            <span className="font-mono text-[13px] text-muted">
              Trasa (Miasto A – Miasto B) <span className="text-muted/80">[nagłówek arkusza]</span>
            </span>
            <input
              id="calc-route"
              type="text"
              value={routeLabel}
              onChange={(e) => setRouteLabel(e.target.value)}
              placeholder="np. Korycin – Grajewo"
              className="w-full rounded-lg border border-line bg-ink2 px-3 py-2 font-mono text-[15px] text-txt focus:border-amber focus:outline-none"
            />
          </label>
          <label htmlFor="calc-variant" className="flex flex-col gap-1">
            <span className="font-mono text-[13px] text-muted">
              Nr z tabeli <span className="text-muted/80">[opcjonalnie]</span>
            </span>
            <input
              id="calc-variant"
              type="text"
              value={variantNumber}
              onChange={(e) => setVariantNumber(e.target.value)}
              placeholder="np. 54"
              className="w-full rounded-lg border border-line bg-ink2 px-3 py-2 font-mono text-[15px] text-txt focus:border-amber focus:outline-none"
            />
          </label>
        </div>

        {/* Główne parametry liczbowe */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-3">
          <NumberField
            id="calc-length"
            label="Długość trasy LSMF"
            unit="km"
            value={input.lengthKm}
            step={1}
            min={1}
            max={400}
            onChange={(v) => update('lengthKm', v)}
          />
          <NumberField
            id="calc-ls"
            label="Spawy co Ls"
            unit="km"
            value={input.spliceEveryKm}
            step={1}
            min={1}
            max={100}
            onChange={(v) => update('spliceEveryKm', v)}
          />
          <NumberField
            id="calc-as"
            label="Strata spawu As"
            unit="dB"
            value={input.spliceLossDb}
            step={0.05}
            min={0}
            max={2}
            onChange={(v) => update('spliceLossDb', v)}
          />
          <NumberField
            id="calc-azl"
            label="Strata złącza Azł"
            unit="dB"
            value={input.connectorLossDb}
            step={0.05}
            min={0}
            max={2}
            onChange={(v) => update('connectorLossDb', v)}
          />
          <NumberField
            id="calc-pm"
            label="Margines Pm"
            unit="dB"
            value={input.marginDb}
            step={0.5}
            min={0}
            max={12}
            onChange={(v) => update('marginDb', v)}
          />
          <NumberField
            id="calc-fbg"
            label="Tłumienie FBG"
            unit="dB"
            value={input.fbgLossDb}
            step={0.1}
            min={0.5}
            max={15}
            onChange={(v) => update('fbgLossDb', v)}
          />
          <NumberField
            id="calc-dcf"
            label="Tłumienie DCF"
            unit="dB"
            value={input.dcfLossDb}
            step={0.1}
            min={1}
            max={25}
            onChange={(v) => update('dcfLossDb', v)}
          />
          <NumberField
            id="calc-eta"
            label="Sprawność PIN η"
            unit="%"
            value={input.etaPercent}
            step={5}
            min={5}
            max={100}
            onChange={(v) => update('etaPercent', v)}
          />
        </div>

        {/* Parametry z kart katalogowych (rozwijane) */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            className="font-mono text-[13px] text-muted hover:text-amber transition-colors bg-transparent border-none p-0 cursor-pointer"
          >
            {showAdvanced
              ? 'Ukryj parametry z kart katalogowych ▴'
              : 'Parametry z kart katalogowych (α_SMF, D, złącza, n₀, f) ▾'}
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3 p-3.5 rounded-xl border border-line bg-ink2/50">
              <NumberField
                id="calc-alpha"
                label="Tłumienie α_SMF"
                unit="dB/km"
                value={input.alphaSmf}
                step={0.01}
                min={0.1}
                max={0.5}
                onChange={(v) => update('alphaSmf', v)}
              />
              <NumberField
                id="calc-disp"
                label="Dyspersja D_SMF"
                unit="ps/nm·km"
                value={input.dispersionSmf}
                step={0.5}
                min={1}
                max={30}
                onChange={(v) => update('dispersionSmf', v)}
              />
              <NumberField
                id="calc-fbg-conn"
                label="Złącza (FBG)"
                unit="szt."
                value={input.fbgConnectors}
                step={1}
                min={0}
                max={10}
                onChange={(v) => update('fbgConnectors', Math.round(v))}
              />
              <NumberField
                id="calc-dcf-conn"
                label="Złącza (DCF)"
                unit="szt."
                value={input.dcfConnectors}
                step={1}
                min={0}
                max={10}
                onChange={(v) => update('dcfConnectors', Math.round(v))}
              />
              <NumberField
                id="calc-photons"
                label="Czułość n₀"
                unit="fot./bit"
                value={input.photonsPerBit}
                step={100}
                min={10}
                max={20000}
                onChange={(v) => update('photonsPerBit', Math.round(v))}
              />
              <NumberField
                id="calc-freq"
                label="Częstotliwość f"
                unit="THz"
                value={input.freqThz}
                step={0.1}
                min={180}
                max={240}
                onChange={(v) => update('freqThz', v)}
              />
            </div>
          )}
        </div>

        {/* Pasek eksportu do Excela (.xlsx) */}
        <div className="rounded-xl border border-green-dim/55 bg-green-dim/10 px-4 py-3 mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[13px] font-bold text-green">
              Arkusz kalkulacyjny z żywymi formułami (Excel / Google Sheets / LibreOffice)
            </div>
            <p className="text-[14px] text-muted-more m-0 mt-0.5 max-w-none">
              Układ wzorowany na załączonym arkuszu projektu: zielone pola wejściowe, automatyczne wzory na tłumienie, dyspersję, spawy, czułość PIN, moc w dBm/mW oraz dobór laserów.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGenerateXlsx}
              className="inline-flex items-center gap-1.5 font-mono text-[13px] font-bold px-3.5 py-2 rounded-lg bg-amber text-on-accent border-none cursor-pointer hover:opacity-90 transition-opacity"
            >
              <svg
                viewBox="0 0 24 24"
                width="15"
                height="15"
                stroke="currentColor"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Generuj arkusz (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center font-mono text-[13px] px-3 py-2 rounded-lg border border-line bg-ink2 text-txt hover:border-amber hover:text-amber transition-colors cursor-pointer"
            >
              Pobierz szablon (.xlsx)
            </button>
          </div>

          {exportStatus && (
            <p className="w-full font-mono text-[13px] text-green m-0 max-w-none" role="status">
              ✓ {exportStatus}
            </p>
          )}
        </div>

        {/* Szybkie metryki pośrednie */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
          <div className="rounded-xl border border-line bg-ink2 px-3 py-2.5">
            <div className="font-mono text-[12px] text-muted">Tłumienie SMF-28</div>
            <div className="font-mono text-[17px] font-bold text-txt num">
              {fmtPl(output.fiberLossDb, 2)} dB
            </div>
            <div className="font-mono text-[12px] text-muted">sieć typu {output.networkType}</div>
          </div>

          <div className="rounded-xl border border-line bg-ink2 px-3 py-2.5">
            <div className="font-mono text-[12px] text-muted">Liczba spawów ns</div>
            <div className="font-mono text-[17px] font-bold text-txt num">
              {output.splicesCount} szt.
            </div>
            <div className="font-mono text-[12px] text-muted">
              Pc: {fmtPl(output.pcFbgDb, 2)} / {fmtPl(output.pcDcfDb, 2)} dB
            </div>
          </div>

          <div className="rounded-xl border border-line bg-ink2 px-3 py-2.5">
            <div className="font-mono text-[12px] text-muted">Dyspersja łącza D</div>
            <div className="font-mono text-[17px] font-bold text-txt num">
              {fmtPl(output.totalDispersionPsNm, 0)} ps/nm
            </div>
            <div className="font-mono text-[12px] text-muted">
              moduł ~{output.suggestedDcmStepKm} km
            </div>
          </div>

          <div className="rounded-xl border border-line bg-ink2 px-3 py-2.5">
            <div className="font-mono text-[12px] text-muted">Zysk z FBG vs DCF</div>
            <div className="font-mono text-[17px] font-bold text-green num">
              {fmtPl(output.fbgAdvantageRatio, 2)}× mniej mW
            </div>
            <div className="font-mono text-[12px] text-muted">
              różnica {fmtPl(output.fbgAdvantageDb, 2)} dB
            </div>
          </div>
        </div>

        {output.spliceFormulaDiffers && (
          <div className="rounded-xl border border-red/40 bg-red/10 px-3.5 py-2.5 mb-4 text-[15px] text-txt">
            <b className="text-red font-mono text-[13px] uppercase mr-1.5">Uwaga (spawy):</b>
            Dla LSMF = {input.lengthKm} km i Ls = {input.spliceEveryKm} km dzielenie jest bez reszty.
            Poprawna liczba spawów wynosi <b>⌈L/Ls⌉ − 1 = {output.splicesCount}</b>, podczas gdy podłoga ⌊L/Ls⌋ daje{' '}
            {output.floorSplicesCount}.
          </div>
        )}

        {/* Tabela wyników */}
        <div className="table-scroll">
          <table className="w-full border-collapse text-[15px]">
            <thead>
              <tr className="bg-ink2 border-b border-line">
                <th className="border border-line px-2.5 py-2 text-left font-mono text-[13px] text-amber">
                  B₀
                </th>
                <th className="border border-line px-2.5 py-2 text-left font-mono text-[13px] text-amber">
                  PR [dBm]
                </th>
                <th className="border border-line px-2.5 py-2 text-left font-mono text-[13px] text-amber">
                  FBG: PS (dBm / mW)
                </th>
                <th className="border border-line px-2.5 py-2 text-left font-mono text-[13px] text-amber">
                  Dobór (FBG)
                </th>
                <th className="border border-line px-2.5 py-2 text-left font-mono text-[13px] text-amber">
                  DCF: PS (dBm / mW)
                </th>
                <th className="border border-line px-2.5 py-2 text-left font-mono text-[13px] text-amber">
                  Dobór (DCF)
                </th>
              </tr>
            </thead>
            <tbody>
              {output.rows.map((r) => (
                <tr key={r.bitrateGbps} className="hover:bg-ink2/50">
                  <td className="border border-line px-2.5 py-2 font-mono font-bold whitespace-nowrap">
                    {r.bitrateGbps} Gb/s
                  </td>
                  <td className="border border-line px-2.5 py-2 font-mono whitespace-nowrap">
                    {fmtPl(r.prDbm, 2)}
                  </td>
                  <td className="border border-line px-2.5 py-2 font-mono whitespace-nowrap">
                    {fmtPl(r.fbgPsDbm, 2)} / <b>{fmtPl(r.fbgPsMw, 2)} mW</b>
                  </td>
                  <td className="border border-line px-2.5 py-2 font-mono text-[14px]">
                    <span className={r.fbgLaser.powerMw ? 'text-green font-semibold' : 'text-red font-semibold'}>
                      {r.fbgLaser.model}
                    </span>
                    {r.fbgLaser.tightMargin && r.fbgLaser.extraMarginDb !== null && (
                      <span className="block text-[12px] text-amber">
                        zapas: +{fmtPl(r.fbgLaser.extraMarginDb, 2)} dB
                      </span>
                    )}
                  </td>
                  <td className="border border-line px-2.5 py-2 font-mono whitespace-nowrap">
                    {fmtPl(r.dcfPsDbm, 2)} / <b>{fmtPl(r.dcfPsMw, 2)} mW</b>
                  </td>
                  <td className="border border-line px-2.5 py-2 font-mono text-[14px]">
                    <span className={r.dcfLaser.powerMw ? 'text-green font-semibold' : 'text-red font-semibold'}>
                      {r.dcfLaser.model}
                    </span>
                    {r.dcfLaser.tightMargin && r.dcfLaser.extraMarginDb !== null && (
                      <span className="block text-[12px] text-amber">
                        zapas: +{fmtPl(r.dcfLaser.extraMarginDb, 2)} dB
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
