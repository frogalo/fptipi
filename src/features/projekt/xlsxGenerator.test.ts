import { describe, expect, it } from 'vitest';
import { generateProjectXlsx, sanitizeFilenameSegment } from './xlsxGenerator';
import { PDF_EXAMPLE_PARAMS } from './data';

/** Prosty parser nagłówków lokalnych ZIP (STORE=0) do weryfikacji w testach */
function parseStoredZip(bytes: Uint8Array): Map<string, string> {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dec = new TextDecoder();
  const files = new Map<string, string>();
  let pos = 0;

  while (pos + 4 <= bytes.length && dv.getUint32(pos, true) === 0x04034b50) {
    const method = dv.getUint16(pos + 8, true);
    expect(method).toBe(0);
    const size = dv.getUint32(pos + 18, true);
    const nameLen = dv.getUint16(pos + 26, true);
    const extraLen = dv.getUint16(pos + 28, true);
    const nameStart = pos + 30;
    const dataStart = nameStart + nameLen + extraLen;
    const name = dec.decode(bytes.subarray(nameStart, nameStart + nameLen));
    const content = dec.decode(bytes.subarray(dataStart, dataStart + size));
    files.set(name, content);
    pos = dataStart + size;
  }

  return files;
}

describe('generateProjectXlsx', () => {
  it('generates a valid OOXML .xlsx archive with live formulas and cached values', () => {
    const bytes = generateProjectXlsx({
      ...PDF_EXAMPLE_PARAMS,
      routeLabel: 'Korycin – Grajewo',
      variantNumber: '54',
    });

    // ZIP local header signature PK\x03\x04
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);

    const files = parseStoredZip(bytes);
    expect(files.has('[Content_Types].xml')).toBe(true);
    expect(files.has('_rels/.rels')).toBe(true);
    expect(files.has('xl/workbook.xml')).toBe(true);
    expect(files.has('xl/_rels/workbook.xml.rels')).toBe(true);
    expect(files.has('xl/styles.xml')).toBe(true);
    expect(files.has('xl/sharedStrings.xml')).toBe(true);
    expect(files.has('xl/worksheets/sheet1.xml')).toBe(true);

    const sheet = files.get('xl/worksheets/sheet1.xml')!;
    const shared = files.get('xl/sharedStrings.xml')!;

    // Kluczowe formuły Excela
    expect(sheet).toContain('<f>C8*C15</f>');
    expect(sheet).toContain('<f>C8*C14</f>');
    expect(sheet).toContain('<f>10*LOG10((C10*C12*C9*C21*10^9)/(C11*10^(-3)))</f>');
    expect(sheet).toContain('<f>MAX(0,ROUNDUP(C8/C2,0)-1)</f>');
    expect(sheet).toContain('<f>C33+C19+C34+C24+C5</f>');
    expect(sheet).toContain('<f>10^(C36/10)</f>');
    expect(sheet).toContain('SWLD (10 mW)');
    expect(sheet).toContain('NY55D-080 (80 mW)');

    // Dane w sharedStrings
    expect(shared).toContain('Projekt: Korycin – Grajewo');
    expect(shared).toContain('Wariant nr 54');
    expect(shared).toContain('DCM FBG');
    expect(shared).toContain('DCF DCM');
  });

  it('reflects custom user parameters in cells and cached results', () => {
    const bytes = generateProjectXlsx({
      ...PDF_EXAMPLE_PARAMS,
      lengthKm: 80,
      spliceEveryKm: 10,
      marginDb: 3,
      routeLabel: 'Gdańsk – Tczew',
    });

    const files = parseStoredZip(bytes);
    const sheet = files.get('xl/worksheets/sheet1.xml')!;

    // L_SMF = 80, L_s = 10 -> 7 spawów, tłumienie SMF = 14.4 dB
    expect(sheet).toContain('<c r="C8" s="3"><v>80</v></c>');
    expect(sheet).toContain('<c r="C2" s="3"><v>10</v></c>');
    expect(sheet).toContain('<c r="C5" s="3"><v>3</v></c>');
    expect(sheet).toContain('<f>C8*C15</f><v>14.4</v>');
  });

  it('sanitizes Polish characters in generated filenames', () => {
    expect(sanitizeFilenameSegment('Korycin – Grajewo (Łódź)')).toBe('Korycin_Grajewo_Lodz');
  });
});
