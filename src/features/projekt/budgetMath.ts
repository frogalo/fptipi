export interface LinkBudgetInput {
  lengthKm: number;
  alphaSmf: number;
  dispersionSmf: number;
  spliceEveryKm: number;
  spliceLossDb: number;
  connectorLossDb: number;
  marginDb: number;
  fbgLossDb: number;
  fbgConnectors: number;
  dcfLossDb: number;
  dcfConnectors: number;
  etaPercent: number;
  photonsPerBit: number;
  freqThz: number;
}

export interface LaserChoice {
  model: string;
  powerMw: number | null;
  powerDbm: number | null;
  extraMarginDb: number | null;
  tightMargin: boolean;
}

export interface BitrateResult {
  bitrateGbps: 1 | 5 | 10;
  prDbm: number;
  fbgPsDbm: number;
  fbgPsMw: number;
  fbgLaser: LaserChoice;
  dcfPsDbm: number;
  dcfPsMw: number;
  dcfLaser: LaserChoice;
}

export interface LinkBudgetOutput {
  fiberLossDb: number;
  splicesCount: number;
  floorSplicesCount: number;
  spliceFormulaDiffers: boolean;
  totalDispersionPsNm: number;
  suggestedDcmStepKm: number;
  networkType: 'LAN' | 'MAN' | 'RAN' | 'WAN';
  pcFbgDb: number;
  pcDcfDb: number;
  totalLossFbgDb: number;
  totalLossDcfDb: number;
  fbgAdvantageRatio: number;
  fbgAdvantageDb: number;
  rows: BitrateResult[];
}

const PLANCK_H = 6.626e-34;

export const AVAILABLE_LASERS_1550: { model: string; powerMw: number }[] = [
  { model: 'SWLD (10 mW)', powerMw: 10 },
  { model: 'NY55D-040 (40 mW)', powerMw: 40 },
  { model: 'NY55D-050 (50 mW)', powerMw: 50 },
  { model: 'NY55D-063 (63 mW)', powerMw: 63 },
  { model: 'NY55D-080 (80 mW)', powerMw: 80 },
  { model: 'NY55D-100 (100 mW)', powerMw: 100 },
];

export function dbmToMw(dbm: number): number {
  return Math.pow(10, dbm / 10);
}

export function mwToDbm(mw: number): number {
  return 10 * Math.log10(mw);
}

export function pickLaser1550(requiredMw: number, requiredDbm: number): LaserChoice {
  const found = AVAILABLE_LASERS_1550.find((l) => l.powerMw >= requiredMw);
  if (!found) {
    return {
      model: 'Przekracza 100 mW (wymaga EDFA)',
      powerMw: null,
      powerDbm: null,
      extraMarginDb: null,
      tightMargin: false,
    };
  }
  const powerDbm = mwToDbm(found.powerMw);
  const extraMarginDb = powerDbm - requiredDbm;
  return {
    model: found.model,
    powerMw: found.powerMw,
    powerDbm,
    extraMarginDb,
    tightMargin: extraMarginDb < 0.5,
  };
}

export function classifyNetworkType(lengthKm: number): 'LAN' | 'MAN' | 'RAN' | 'WAN' {
  if (lengthKm <= 5) return 'LAN';
  if (lengthKm <= 80) return 'MAN';
  if (lengthKm <= 300) return 'RAN';
  return 'WAN';
}

export function computeLinkBudget(input: LinkBudgetInput): LinkBudgetOutput {
  const lengthKm = Math.max(1, input.lengthKm);
  const spliceEveryKm = Math.max(0.5, input.spliceEveryKm);
  const eta = Math.min(1, Math.max(0.01, input.etaPercent / 100));
  const photons = Math.max(10, input.photonsPerBit);
  const freqHz = Math.max(100, input.freqThz) * 1e12;

  const fiberLossDb = input.alphaSmf * lengthKm;
  const splicesCount = Math.max(0, Math.ceil(lengthKm / spliceEveryKm) - 1);
  const floorSplicesCount = Math.max(0, Math.floor(lengthKm / spliceEveryKm));
  const spliceFormulaDiffers = splicesCount !== floorSplicesCount;

  const totalDispersionPsNm = lengthKm * input.dispersionSmf;
  const suggestedDcmStepKm = Math.max(20, Math.round(lengthKm / 20) * 20);
  const networkType = classifyNetworkType(lengthKm);

  const pcFbgDb = splicesCount * input.spliceLossDb + input.fbgConnectors * input.connectorLossDb;
  const pcDcfDb = splicesCount * input.spliceLossDb + input.dcfConnectors * input.connectorLossDb;

  const totalLossFbgDb = fiberLossDb + pcFbgDb + input.fbgLossDb + input.marginDb;
  const totalLossDcfDb = fiberLossDb + pcDcfDb + input.dcfLossDb + input.marginDb;

  const fbgAdvantageDb = totalLossDcfDb - totalLossFbgDb;
  const fbgAdvantageRatio = Math.pow(10, fbgAdvantageDb / 10);

  const bitrates: (1 | 5 | 10)[] = [1, 5, 10];
  const rows: BitrateResult[] = bitrates.map((bitrateGbps) => {
    const b0 = bitrateGbps * 1e9;
    const prWatts = (photons * PLANCK_H * freqHz * b0) / eta;
    const prDbm = 10 * Math.log10(prWatts / 1e-3);

    const fbgPsDbm = totalLossFbgDb + prDbm;
    const fbgPsMw = dbmToMw(fbgPsDbm);
    const dcfPsDbm = totalLossDcfDb + prDbm;
    const dcfPsMw = dbmToMw(dcfPsDbm);

    return {
      bitrateGbps,
      prDbm,
      fbgPsDbm,
      fbgPsMw,
      fbgLaser: pickLaser1550(fbgPsMw, fbgPsDbm),
      dcfPsDbm,
      dcfPsMw,
      dcfLaser: pickLaser1550(dcfPsMw, dcfPsDbm),
    };
  });

  return {
    fiberLossDb,
    splicesCount,
    floorSplicesCount,
    spliceFormulaDiffers,
    totalDispersionPsNm,
    suggestedDcmStepKm,
    networkType,
    pcFbgDb,
    pcDcfDb,
    totalLossFbgDb,
    totalLossDcfDb,
    fbgAdvantageRatio,
    fbgAdvantageDb,
    rows,
  };
}

export function fmtPl(value: number, decimals = 2): string {
  return value.toFixed(decimals).replace('.', ',');
}
