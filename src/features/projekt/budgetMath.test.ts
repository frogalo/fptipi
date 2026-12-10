import { describe, expect, it } from 'vitest';
import { computeLinkBudget } from './budgetMath';
import { PDF_EXAMPLE_PARAMS } from './data';

describe('computeLinkBudget (Korycin–Grajewo PDF verification & edge cases)', () => {
  it('reproduces the exact Korycin–Grajewo PDF results for 1, 5, and 10 Gb/s', () => {
    const res = computeLinkBudget({ ...PDF_EXAMPLE_PARAMS });

    expect(res.fiberLossDb).toBeCloseTo(19.98, 2);
    expect(res.splicesCount).toBe(7);
    expect(res.spliceFormulaDiffers).toBe(false);
    expect(res.totalDispersionPsNm).toBe(1998);
    expect(res.networkType).toBe('RAN');
    expect(res.pcFbgDb).toBeCloseTo(2.4, 2);
    expect(res.pcDcfDb).toBeCloseTo(2.2, 2);
    expect(res.fbgAdvantageDb).toBeCloseTo(5.6, 2);
    expect(res.fbgAdvantageRatio).toBeCloseTo(3.63, 2);

    // 1 Gb/s
    expect(res.rows[0].prDbm).toBeCloseTo(-25.12, 2);
    expect(res.rows[0].fbgPsDbm).toBeCloseTo(2.76, 2);
    expect(res.rows[0].fbgPsMw).toBeCloseTo(1.89, 2);
    expect(res.rows[0].fbgLaser.model).toBe('SWLD (10 mW)');
    expect(res.rows[0].dcfPsDbm).toBeCloseTo(8.36, 2);
    expect(res.rows[0].dcfPsMw).toBeCloseTo(6.85, 2);
    expect(res.rows[0].dcfLaser.model).toBe('SWLD (10 mW)');

    // 5 Gb/s
    expect(res.rows[1].prDbm).toBeCloseTo(-18.13, 2);
    expect(res.rows[1].fbgPsMw).toBeCloseTo(9.44, 1);
    expect(res.rows[1].fbgLaser.model).toBe('SWLD (10 mW)');
    expect(res.rows[1].fbgLaser.tightMargin).toBe(true);
    expect(res.rows[1].dcfPsMw).toBeCloseTo(34.27, 1);
    expect(res.rows[1].dcfLaser.model).toBe('NY55D-040 (40 mW)');

    // 10 Gb/s
    expect(res.rows[2].prDbm).toBeCloseTo(-15.12, 2);
    expect(res.rows[2].fbgPsMw).toBeCloseTo(18.88, 1);
    expect(res.rows[2].fbgLaser.model).toBe('NY55D-040 (40 mW)');
    expect(res.rows[2].dcfPsMw).toBeCloseTo(68.53, 1);
    expect(res.rows[2].dcfLaser.model).toBe('NY55D-080 (80 mW)');
  });

  it('flags the floor vs ceil-1 splice pitfall when LSMF is an exact multiple of Ls', () => {
    const res = computeLinkBudget({
      ...PDF_EXAMPLE_PARAMS,
      lengthKm: 120,
      spliceEveryKm: 15,
    });

    expect(res.splicesCount).toBe(7);
    expect(res.floorSplicesCount).toBe(8);
    expect(res.spliceFormulaDiffers).toBe(true);
  });

  it('reports when required laser power exceeds 100 mW catalog limit', () => {
    const res = computeLinkBudget({
      ...PDF_EXAMPLE_PARAMS,
      lengthKm: 200,
    });

    expect(res.rows[2].dcfLaser.powerMw).toBeNull();
    expect(res.rows[2].dcfLaser.model).toMatch(/EDFA/i);
  });
});
