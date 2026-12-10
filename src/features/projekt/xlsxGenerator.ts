import { computeLinkBudget, type LinkBudgetInput } from './budgetMath';

export interface ProjectWorkbookOptions extends LinkBudgetInput {
  routeLabel?: string;
  variantNumber?: string;
  wavelengthNm?: number;
}

// --- Minimalny, deterministyczny zapis ZIP (metoda STORE = 0, pełna zgodność CRC-32) ---

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

const textEncoder = new TextEncoder();

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

function buildZip(entries: ZipEntry[]): Uint8Array {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = textEncoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);
    const size = data.length;

    // Local file header (30 B + name)
    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); // signature
    lv.setUint16(4, 20, true);         // version needed (2.0)
    lv.setUint16(6, 0x0800, true);     // UTF-8 filename flag
    lv.setUint16(8, 0, true);          // method 0 = STORE
    lv.setUint16(10, 0, true);         // mod time
    lv.setUint16(12, 0x5421, true);    // mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    localParts.push(local, data);

    // Central directory header (46 B + name)
    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    centralParts.push(central);
    offset += local.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLength);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

// --- XML helpers ---

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

type CellSpec =
  | { ref: string; kind: 'str'; value: string; style?: number }
  | { ref: string; kind: 'num'; value: number; style?: number }
  | { ref: string; kind: 'formula'; formula: string; cached: number | string; cachedType?: 'num' | 'str'; style?: number };

/**
 * Style IDs w xl/styles.xml:
 * 0 = normalny tekst
 * 1 = pogrubiony nagłówek tabeli (jasnoszare tło + cienka ramka)
 * 2 = pogrubiona etykieta sekcji (np. "Treść zadania:")
 * 3 = komórka wejściowa do edycji (jasnozielone tło jak w fiza.xlsx + cienka ramka)
 * 4 = wynik liczbowy 0.00 (ramka, wyrównanie do prawej)
 * 5 = wynik całkowity 0 (ramka, wyrównanie do prawej)
 * 6 = nagłówek bloku DCM FBG / DCF DCM (żółte/bursztynowe tło + pogrubienie)
 * 7 = wynik główny P_s_min / laser (pogrubienie + jasne tło + ramka)
 * 8 = wynik naukowy 0.000E+00 (np. stała Plancka h)
 * 9 = wynik 0.0 (np. dB z 1 miejscem po przecinku)
 */
const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="4">
    <numFmt numFmtId="164" formatCode="0.0"/>
    <numFmt numFmtId="165" formatCode="0.00"/>
    <numFmt numFmtId="166" formatCode="0.000E+00"/>
    <numFmt numFmtId="167" formatCode="0"/>
  </numFmts>
  <fonts count="3">
    <font><sz val="10"/><color rgb="FF111827"/><name val="Arial"/></font>
    <font><b/><sz val="10"/><color rgb="FF111827"/><name val="Arial"/></font>
    <font><b/><sz val="10"/><color rgb="FF065F46"/><name val="Arial"/></font>
  </fonts>
  <fills count="6">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE5E7EB"/><bgColor rgb="FFE5E7EB"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD9EAD3"/><bgColor rgb="FFD9EAD3"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor rgb="FFFFF2CC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/><bgColor rgb="FFECFDF5"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="10">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"><alignment horizontal="right"/></xf>
    <xf numFmtId="167" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"><alignment horizontal="right"/></xf>
    <xf numFmtId="0" fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center"/></xf>
    <xf numFmtId="165" fontId="2" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1"><alignment horizontal="right"/></xf>
    <xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"><alignment horizontal="right"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"><alignment horizontal="right"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

function laserFormula(mwCell: string): string {
  return `IF(${mwCell}<=10,"SWLD (10 mW)",IF(${mwCell}<=40,"NY55D-040 (40 mW)",IF(${mwCell}<=50,"NY55D-050 (50 mW)",IF(${mwCell}<=63,"NY55D-063 (63 mW)",IF(${mwCell}<=80,"NY55D-080 (80 mW)",IF(${mwCell}<=100,"NY55D-100 (100 mW)","Wymaga EDFA (>100 mW)"))))))`;
}

export function generateProjectXlsx(options: ProjectWorkbookOptions): Uint8Array {
  const res = computeLinkBudget(options);
  const wavelengthNm = options.wavelengthNm ?? 1550;
  const routeLabel = (options.routeLabel ?? '').trim();
  const variantNumber = (options.variantNumber ?? '').trim();
  const etaDecimal = options.etaPercent / 100;
  const freqHz = options.freqThz * 1e12;
  const hPlanck = 6.626e-34;

  const rows: { r: number; cells: CellSpec[] }[] = [
    {
      r: 1,
      cells: [
        { ref: 'A1', kind: 'str', value: routeLabel ? `Projekt: ${routeLabel}` : 'Projekt łącza światłowodowego', style: 1 },
        { ref: 'B1', kind: 'str', value: 'Parametr', style: 1 },
        { ref: 'C1', kind: 'str', value: 'Wartość', style: 1 },
        { ref: 'D1', kind: 'str', value: 'Jednostka', style: 1 },
        ...(variantNumber
          ? [{ ref: 'F1', kind: 'str' as const, value: `Wariant nr ${variantNumber}`, style: 1 }]
          : []),
      ],
    },
    // Treść zadania (zielone pola wejściowe jak w fiza.xlsx)
    {
      r: 2,
      cells: [
        { ref: 'A2', kind: 'str', value: 'Treść zadania:', style: 2 },
        { ref: 'B2', kind: 'str', value: 'L_s', style: 0 },
        { ref: 'C2', kind: 'num', value: options.spliceEveryKm, style: 3 },
        { ref: 'D2', kind: 'str', value: 'km', style: 0 },
      ],
    },
    {
      r: 3,
      cells: [
        { ref: 'B3', kind: 'str', value: 'A_zl', style: 0 },
        { ref: 'C3', kind: 'num', value: options.connectorLossDb, style: 3 },
        { ref: 'D3', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    {
      r: 4,
      cells: [
        { ref: 'B4', kind: 'str', value: 'A_s', style: 0 },
        { ref: 'C4', kind: 'num', value: options.spliceLossDb, style: 3 },
        { ref: 'D4', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    {
      r: 5,
      cells: [
        { ref: 'B5', kind: 'str', value: 'P_M', style: 0 },
        { ref: 'C5', kind: 'num', value: options.marginDb, style: 3 },
        { ref: 'D5', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    {
      r: 7,
      cells: [
        { ref: 'A7', kind: 'str', value: 'Parametry łącza:', style: 2 },
        { ref: 'B7', kind: 'str', value: 'λ', style: 0 },
        { ref: 'C7', kind: 'num', value: wavelengthNm, style: 3 },
        { ref: 'D7', kind: 'str', value: 'nm', style: 0 },
      ],
    },
    {
      r: 8,
      cells: [
        { ref: 'B8', kind: 'str', value: 'L_SMF', style: 0 },
        { ref: 'C8', kind: 'num', value: options.lengthKm, style: 3 },
        { ref: 'D8', kind: 'str', value: 'km', style: 0 },
      ],
    },
    {
      r: 9,
      cells: [
        { ref: 'B9', kind: 'str', value: 'f', style: 0 },
        { ref: 'C9', kind: 'formula', formula: `${options.freqThz}*10^12`, cached: freqHz, style: 8 },
        { ref: 'D9', kind: 'str', value: 'Hz', style: 0 },
      ],
    },
    {
      r: 10,
      cells: [
        { ref: 'B10', kind: 'str', value: 'n_0', style: 0 },
        { ref: 'C10', kind: 'num', value: options.photonsPerBit, style: 3 },
        { ref: 'D10', kind: 'str', value: 'fotony/bit', style: 0 },
      ],
    },
    {
      r: 11,
      cells: [
        { ref: 'B11', kind: 'str', value: 'sprawność η', style: 0 },
        { ref: 'C11', kind: 'num', value: etaDecimal, style: 3 },
        { ref: 'D11', kind: 'str', value: '-', style: 0 },
      ],
    },
    {
      r: 12,
      cells: [
        { ref: 'B12', kind: 'str', value: 'h', style: 0 },
        { ref: 'C12', kind: 'formula', formula: '6.626*POWER(10,-34)', cached: hPlanck, style: 8 },
        { ref: 'D12', kind: 'str', value: 'J*s', style: 0 },
      ],
    },
    // Karty katalogowe
    {
      r: 14,
      cells: [
        { ref: 'A14', kind: 'str', value: 'Karty katalogowe:', style: 2 },
        { ref: 'B14', kind: 'str', value: 'D_SMF', style: 0 },
        { ref: 'C14', kind: 'num', value: options.dispersionSmf, style: 3 },
        { ref: 'D14', kind: 'str', value: 'ps/(nm*km)', style: 0 },
      ],
    },
    {
      r: 15,
      cells: [
        { ref: 'B15', kind: 'str', value: 'α_SMF', style: 0 },
        { ref: 'C15', kind: 'num', value: options.alphaSmf, style: 3 },
        { ref: 'D15', kind: 'str', value: 'dB/km', style: 0 },
      ],
    },
    {
      r: 16,
      cells: [
        { ref: 'B16', kind: 'str', value: 'P_FBG', style: 0 },
        { ref: 'C16', kind: 'num', value: options.fbgLossDb, style: 3 },
        { ref: 'D16', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    {
      r: 17,
      cells: [
        { ref: 'B17', kind: 'str', value: 'P_DCF', style: 0 },
        { ref: 'C17', kind: 'num', value: options.dcfLossDb, style: 3 },
        { ref: 'D17', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    // Obliczenia podstawowe
    {
      r: 19,
      cells: [
        { ref: 'A19', kind: 'str', value: 'Obliczenia:', style: 2 },
        { ref: 'B19', kind: 'str', value: 'α_SMF*L_SMF', style: 0 },
        { ref: 'C19', kind: 'formula', formula: 'C8*C15', cached: res.fiberLossDb, style: 4 },
        { ref: 'D19', kind: 'str', value: 'dB', style: 0 },
        { ref: 'F19', kind: 'str', value: 'Dyspersja D', style: 0 },
        { ref: 'G19', kind: 'formula', formula: 'C8*C14', cached: res.totalDispersionPsNm, style: 4 },
        { ref: 'H19', kind: 'str', value: 'ps/nm', style: 0 },
      ],
    },
    {
      r: 21,
      cells: [
        { ref: 'B21', kind: 'str', value: 'przepływność 1', style: 0 },
        { ref: 'C21', kind: 'num', value: 1, style: 3 },
        { ref: 'D21', kind: 'str', value: 'Gb/s', style: 0 },
      ],
    },
    {
      r: 22,
      cells: [
        { ref: 'B22', kind: 'str', value: 'przepływność 2', style: 0 },
        { ref: 'C22', kind: 'num', value: 5, style: 3 },
        { ref: 'D22', kind: 'str', value: 'Gb/s', style: 0 },
      ],
    },
    {
      r: 23,
      cells: [
        { ref: 'B23', kind: 'str', value: 'przepływność 3', style: 0 },
        { ref: 'C23', kind: 'num', value: 10, style: 3 },
        { ref: 'D23', kind: 'str', value: 'Gb/s', style: 0 },
      ],
    },
    {
      r: 24,
      cells: [
        { ref: 'B24', kind: 'str', value: 'P_R(1 Gb/s)', style: 0 },
        {
          ref: 'C24',
          kind: 'formula',
          formula: '10*LOG10((C10*C12*C9*C21*10^9)/(C11*10^(-3)))',
          cached: res.rows[0].prDbm,
          style: 4,
        },
        { ref: 'D24', kind: 'str', value: 'dBm', style: 0 },
      ],
    },
    {
      r: 25,
      cells: [
        { ref: 'B25', kind: 'str', value: 'P_R(5 Gb/s)', style: 0 },
        {
          ref: 'C25',
          kind: 'formula',
          formula: '10*LOG10((C10*C12*C9*C22*10^9)/(C11*10^(-3)))',
          cached: res.rows[1].prDbm,
          style: 4,
        },
        { ref: 'D25', kind: 'str', value: 'dBm', style: 0 },
      ],
    },
    {
      r: 26,
      cells: [
        { ref: 'B26', kind: 'str', value: 'P_R(10 Gb/s)', style: 0 },
        {
          ref: 'C26',
          kind: 'formula',
          formula: '10*LOG10((C10*C12*C9*C23*10^9)/(C11*10^(-3)))',
          cached: res.rows[2].prDbm,
          style: 4,
        },
        { ref: 'D26', kind: 'str', value: 'dBm', style: 0 },
      ],
    },
    // Porównanie DCM FBG vs DCF DCM
    {
      r: 28,
      cells: [
        { ref: 'B28', kind: 'str', value: 'Moduł', style: 6 },
        { ref: 'C28', kind: 'str', value: 'DCM FBG', style: 6 },
        { ref: 'D28', kind: 'str', value: 'Jedn.', style: 6 },
        { ref: 'F28', kind: 'str', value: 'Moduł', style: 6 },
        { ref: 'G28', kind: 'str', value: 'DCF DCM', style: 6 },
        { ref: 'H28', kind: 'str', value: 'Jedn.', style: 6 },
      ],
    },
    {
      r: 29,
      cells: [
        { ref: 'B29', kind: 'str', value: 'Liczba spawów', style: 0 },
        { ref: 'C29', kind: 'formula', formula: 'MAX(0,ROUNDUP(C8/C2,0)-1)', cached: res.splicesCount, style: 5 },
        { ref: 'D29', kind: 'str', value: 'szt.', style: 0 },
        { ref: 'F29', kind: 'str', value: 'Liczba spawów', style: 0 },
        { ref: 'G29', kind: 'formula', formula: 'MAX(0,ROUNDUP(C8/C2,0)-1)', cached: res.splicesCount, style: 5 },
        { ref: 'H29', kind: 'str', value: 'szt.', style: 0 },
      ],
    },
    {
      r: 30,
      cells: [
        { ref: 'B30', kind: 'str', value: 'A_s_N', style: 0 },
        { ref: 'C30', kind: 'formula', formula: 'C29*C4', cached: res.splicesCount * options.spliceLossDb, style: 9 },
        { ref: 'D30', kind: 'str', value: 'dB', style: 0 },
        { ref: 'F30', kind: 'str', value: 'A_s_N', style: 0 },
        { ref: 'G30', kind: 'formula', formula: 'G29*C4', cached: res.splicesCount * options.spliceLossDb, style: 9 },
        { ref: 'H30', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    {
      r: 31,
      cells: [
        { ref: 'B31', kind: 'str', value: 'Uwzgl. złącza', style: 0 },
        { ref: 'C31', kind: 'num', value: options.fbgConnectors, style: 3 },
        { ref: 'D31', kind: 'str', value: 'szt.', style: 0 },
        { ref: 'F31', kind: 'str', value: 'Uwzgl. złącza', style: 0 },
        { ref: 'G31', kind: 'num', value: options.dcfConnectors, style: 3 },
        { ref: 'H31', kind: 'str', value: 'szt.', style: 0 },
      ],
    },
    {
      r: 32,
      cells: [
        { ref: 'B32', kind: 'str', value: 'A_zl_N', style: 0 },
        { ref: 'C32', kind: 'formula', formula: 'C31*C3', cached: options.fbgConnectors * options.connectorLossDb, style: 9 },
        { ref: 'D32', kind: 'str', value: 'dB', style: 0 },
        { ref: 'F32', kind: 'str', value: 'A_zl_N', style: 0 },
        { ref: 'G32', kind: 'formula', formula: 'G31*C3', cached: options.dcfConnectors * options.connectorLossDb, style: 9 },
        { ref: 'H32', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    {
      r: 33,
      cells: [
        { ref: 'B33', kind: 'str', value: 'P_C', style: 0 },
        { ref: 'C33', kind: 'formula', formula: 'C30+C32', cached: res.pcFbgDb, style: 9 },
        { ref: 'D33', kind: 'str', value: 'dB', style: 0 },
        { ref: 'F33', kind: 'str', value: 'P_C', style: 0 },
        { ref: 'G33', kind: 'formula', formula: 'G30+G32', cached: res.pcDcfDb, style: 9 },
        { ref: 'H33', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    {
      r: 34,
      cells: [
        { ref: 'B34', kind: 'str', value: 'P_FBG', style: 0 },
        { ref: 'C34', kind: 'formula', formula: 'C16', cached: options.fbgLossDb, style: 9 },
        { ref: 'D34', kind: 'str', value: 'dB', style: 0 },
        { ref: 'F34', kind: 'str', value: 'P_DCF', style: 0 },
        { ref: 'G34', kind: 'formula', formula: 'C17', cached: options.dcfLossDb, style: 9 },
        { ref: 'H34', kind: 'str', value: 'dB', style: 0 },
      ],
    },
    // Minimalna moc [dBm]
    {
      r: 36,
      cells: [
        { ref: 'B36', kind: 'str', value: 'P_s_min(1 Gb/s)', style: 0 },
        { ref: 'C36', kind: 'formula', formula: 'C33+C19+C34+C24+C5', cached: res.rows[0].fbgPsDbm, style: 4 },
        { ref: 'D36', kind: 'str', value: 'dBm', style: 0 },
        { ref: 'F36', kind: 'str', value: 'P_s_min(1 Gb/s)', style: 0 },
        { ref: 'G36', kind: 'formula', formula: 'G33+C19+G34+C24+C5', cached: res.rows[0].dcfPsDbm, style: 4 },
        { ref: 'H36', kind: 'str', value: 'dBm', style: 0 },
      ],
    },
    {
      r: 37,
      cells: [
        { ref: 'B37', kind: 'str', value: 'P_s_min(5 Gb/s)', style: 0 },
        { ref: 'C37', kind: 'formula', formula: 'C33+C19+C34+C25+C5', cached: res.rows[1].fbgPsDbm, style: 4 },
        { ref: 'D37', kind: 'str', value: 'dBm', style: 0 },
        { ref: 'F37', kind: 'str', value: 'P_s_min(5 Gb/s)', style: 0 },
        { ref: 'G37', kind: 'formula', formula: 'G33+C19+G34+C25+C5', cached: res.rows[1].dcfPsDbm, style: 4 },
        { ref: 'H37', kind: 'str', value: 'dBm', style: 0 },
      ],
    },
    {
      r: 38,
      cells: [
        { ref: 'B38', kind: 'str', value: 'P_s_min(10 Gb/s)', style: 0 },
        { ref: 'C38', kind: 'formula', formula: 'C33+C19+C34+C26+C5', cached: res.rows[2].fbgPsDbm, style: 4 },
        { ref: 'D38', kind: 'str', value: 'dBm', style: 0 },
        { ref: 'F38', kind: 'str', value: 'P_s_min(10 Gb/s)', style: 0 },
        { ref: 'G38', kind: 'formula', formula: 'G33+C19+G34+C26+C5', cached: res.rows[2].dcfPsDbm, style: 4 },
        { ref: 'H38', kind: 'str', value: 'dBm', style: 0 },
      ],
    },
    // Minimalna moc [mW]
    {
      r: 40,
      cells: [
        { ref: 'B40', kind: 'str', value: 'P_s_min(1 Gb/s)', style: 0 },
        { ref: 'C40', kind: 'formula', formula: '10^(C36/10)', cached: res.rows[0].fbgPsMw, style: 7 },
        { ref: 'D40', kind: 'str', value: 'mW', style: 0 },
        { ref: 'F40', kind: 'str', value: 'P_s_min(1 Gb/s)', style: 0 },
        { ref: 'G40', kind: 'formula', formula: '10^(G36/10)', cached: res.rows[0].dcfPsMw, style: 7 },
        { ref: 'H40', kind: 'str', value: 'mW', style: 0 },
      ],
    },
    {
      r: 41,
      cells: [
        { ref: 'B41', kind: 'str', value: 'P_s_min(5 Gb/s)', style: 0 },
        { ref: 'C41', kind: 'formula', formula: '10^(C37/10)', cached: res.rows[1].fbgPsMw, style: 7 },
        { ref: 'D41', kind: 'str', value: 'mW', style: 0 },
        { ref: 'F41', kind: 'str', value: 'P_s_min(5 Gb/s)', style: 0 },
        { ref: 'G41', kind: 'formula', formula: '10^(G37/10)', cached: res.rows[1].dcfPsMw, style: 7 },
        { ref: 'H41', kind: 'str', value: 'mW', style: 0 },
      ],
    },
    {
      r: 42,
      cells: [
        { ref: 'B42', kind: 'str', value: 'P_s_min(10 Gb/s)', style: 0 },
        { ref: 'C42', kind: 'formula', formula: '10^(C38/10)', cached: res.rows[2].fbgPsMw, style: 7 },
        { ref: 'D42', kind: 'str', value: 'mW', style: 0 },
        { ref: 'F42', kind: 'str', value: 'P_s_min(10 Gb/s)', style: 0 },
        { ref: 'G42', kind: 'formula', formula: '10^(G38/10)', cached: res.rows[2].dcfPsMw, style: 7 },
        { ref: 'H42', kind: 'str', value: 'mW', style: 0 },
      ],
    },
    // Automatyczny dobór laserów
    {
      r: 44,
      cells: [
        { ref: 'B44', kind: 'str', value: 'Laser (1 Gb/s)', style: 2 },
        { ref: 'C44', kind: 'formula', formula: laserFormula('C40'), cached: res.rows[0].fbgLaser.model, cachedType: 'str', style: 7 },
        { ref: 'F44', kind: 'str', value: 'Laser (1 Gb/s)', style: 2 },
        { ref: 'G44', kind: 'formula', formula: laserFormula('G40'), cached: res.rows[0].dcfLaser.model, cachedType: 'str', style: 7 },
      ],
    },
    {
      r: 45,
      cells: [
        { ref: 'B45', kind: 'str', value: 'Laser (5 Gb/s)', style: 2 },
        { ref: 'C45', kind: 'formula', formula: laserFormula('C41'), cached: res.rows[1].fbgLaser.model, cachedType: 'str', style: 7 },
        { ref: 'F45', kind: 'str', value: 'Laser (5 Gb/s)', style: 2 },
        { ref: 'G45', kind: 'formula', formula: laserFormula('G41'), cached: res.rows[1].dcfLaser.model, cachedType: 'str', style: 7 },
      ],
    },
    {
      r: 46,
      cells: [
        { ref: 'B46', kind: 'str', value: 'Laser (10 Gb/s)', style: 2 },
        { ref: 'C46', kind: 'formula', formula: laserFormula('C42'), cached: res.rows[2].fbgLaser.model, cachedType: 'str', style: 7 },
        { ref: 'F46', kind: 'str', value: 'Laser (10 Gb/s)', style: 2 },
        { ref: 'G46', kind: 'formula', formula: laserFormula('G42'), cached: res.rows[2].dcfLaser.model, cachedType: 'str', style: 7 },
      ],
    },
  ];

  // Budowa tabeli sharedStrings
  const sharedList: string[] = [];
  const sharedMap = new Map<string, number>();
  const getSharedIndex = (text: string): number => {
    const existing = sharedMap.get(text);
    if (existing !== undefined) return existing;
    const idx = sharedList.length;
    sharedList.push(text);
    sharedMap.set(text, idx);
    return idx;
  };

  const rowsXml = rows
    .map((row) => {
      const cellsXml = row.cells
        .map((cell) => {
          const sAttr = cell.style !== undefined ? ` s="${cell.style}"` : '';
          if (cell.kind === 'str') {
            const idx = getSharedIndex(cell.value);
            return `<c r="${cell.ref}"${sAttr} t="s"><v>${idx}</v></c>`;
          }
          if (cell.kind === 'num') {
            return `<c r="${cell.ref}"${sAttr}><v>${Number(cell.value.toPrecision(12))}</v></c>`;
          }
          if (cell.cachedType === 'str') {
            return `<c r="${cell.ref}"${sAttr} t="str"><f>${escXml(cell.formula)}</f><v>${escXml(String(cell.cached))}</v></c>`;
          }
          const cleanNum = typeof cell.cached === 'number' ? Number(cell.cached.toPrecision(12)) : cell.cached;
          return `<c r="${cell.ref}"${sAttr}><f>${escXml(cell.formula)}</f><v>${cleanNum}</v></c>`;
        })
        .join('');
      return `<row r="${row.r}">${cellsXml}</row>`;
    })
    .join('');

  const sharedStringsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${sharedList.length}" uniqueCount="${sharedList.length}">${sharedList
    .map((s) => `<si><t xml:space="preserve">${escXml(s)}</t></si>`)
    .join('')}</sst>`;

  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="16"/>
  <cols>
    <col min="1" max="1" width="24" customWidth="1"/>
    <col min="2" max="2" width="18" customWidth="1"/>
    <col min="3" max="3" width="22" customWidth="1"/>
    <col min="4" max="4" width="13" customWidth="1"/>
    <col min="5" max="5" width="4" customWidth="1"/>
    <col min="6" max="6" width="18" customWidth="1"/>
    <col min="7" max="7" width="22" customWidth="1"/>
    <col min="8" max="8" width="13" customWidth="1"/>
  </cols>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Obliczenia" sheetId="1" r:id="rId1"/></sheets>
  <calcPr fullCalcOnLoad="1"/>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`;

  return buildZip([
    { name: '[Content_Types].xml', data: textEncoder.encode(contentTypesXml) },
    { name: '_rels/.rels', data: textEncoder.encode(rootRelsXml) },
    { name: 'xl/workbook.xml', data: textEncoder.encode(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: textEncoder.encode(workbookRelsXml) },
    { name: 'xl/styles.xml', data: textEncoder.encode(STYLES_XML) },
    { name: 'xl/sharedStrings.xml', data: textEncoder.encode(sharedStringsXml) },
    { name: 'xl/worksheets/sheet1.xml', data: textEncoder.encode(sheet1Xml) },
  ]);
}

export function sanitizeFilenameSegment(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

export function downloadProjectXlsx(options: ProjectWorkbookOptions, filename?: string): void {
  const bytes = generateProjectXlsx(options);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const routeSeg = options.routeLabel ? sanitizeFilenameSegment(options.routeLabel) : '';
  a.href = url;
  a.download = filename ?? (routeSeg ? `FPTiTI_obliczenia_${routeSeg}.xlsx` : 'FPTiTI_obliczenia.xlsx');
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
