import { describe, expect, it } from 'vitest';
import { calculateOptima } from './calculate';
import { createOptimaProConfig } from './createConfig';
import { optimaSizeSummaryName } from './presets';
import { resolveOptimaDiscount } from './discount';
import { overallSizeMm, snapMmToModules } from './geometry';
import { moduleTextureRotationDeg } from './moduleLayout';
import { optimaCellKey } from './paint';

describe('optima geometry', () => {
  it('считает наружный габарит с кантом как (n+1)×150', () => {
    expect(overallSizeMm(3, true)).toBe(600);
    expect(overallSizeMm(4, true)).toBe(750);
    expect(overallSizeMm(5, true)).toBe(900);
    expect(overallSizeMm(7, true)).toBe(1200);
    expect(overallSizeMm(5, false)).toBe(750);
  });

  it('snap мм к модулям', () => {
    expect(snapMmToModules(600, true)).toBe(3);
    expect(snapMmToModules(910, true)).toBe(5);
    expect(snapMmToModules(900, false)).toBe(6);
  });
});

describe('optima calculate', () => {
  it('Mini kit: 15 модулей, 8+8 кант, 4 угла (широкая ориентация)', () => {
    const config = createOptimaProConfig();
    const calc = calculateOptima(config);
    expect(calc.moduleCount).toBe(15);
    expect(calc.kant1Count).toBe(8);
    expect(calc.kant2Count).toBe(8);
    expect(calc.cornerCount).toBe(4);
    expect(calc.overallWidthMm).toBe(900);
    expect(calc.overallLengthMm).toBe(600);
    expect(calc.usingKitPrice).toBe(true);
    expect(calc.kitUnitPrice).toBe(2215);
  });

  it('микс цветов считает по факту, без kit-цены', () => {
    const config = createOptimaProConfig();
    config.moduleColors = { [optimaCellKey(0, 0)]: 'ral8025' };
    const calc = calculateOptima(config);
    expect(calc.usingKitPrice).toBe(false);
    expect(calc.modulesByColor).toHaveLength(2);
    expect(calc.totalPrice).toBeGreaterThan(0);
  });

  it('без канта — нулевые канты и углы', () => {
    const config = { ...createOptimaProConfig(), hasKant: false };
    const calc = calculateOptima(config);
    expect(calc.kant1Count).toBe(0);
    expect(calc.cornerCount).toBe(0);
    expect(calc.overallWidthMm).toBe(750);
    expect(calc.overallLengthMm).toBe(450);
  });

  it('применяет объёмную скидку от розницы', () => {
    const config = {
      ...createOptimaProConfig(),
      carpetCount: 28, // Mini 2215 × 28 ≈ 62 020
    };
    const calc = calculateOptima(config);
    expect(calc.subtotalPrice).toBeGreaterThanOrEqual(60_000);
    expect(calc.discountPercent).toBe(15);
    expect(calc.totalPrice).toBeCloseTo(calc.subtotalPrice * 0.85);
  });
});

describe('optima discount', () => {
  it('пороги 30к / 60к / 100к', () => {
    expect(resolveOptimaDiscount(29_999).discountPercent).toBe(0);
    expect(resolveOptimaDiscount(30_000).discountPercent).toBe(5);
    expect(resolveOptimaDiscount(59_999).discountPercent).toBe(5);
    expect(resolveOptimaDiscount(60_000).discountPercent).toBe(15);
    expect(resolveOptimaDiscount(100_000).managerBonusEligible).toBe(false);
    expect(resolveOptimaDiscount(100_001).managerBonusEligible).toBe(true);
  });
});

describe('optima size summary', () => {
  it('отделяет имя пресета от ручного размера', () => {
    expect(optimaSizeSummaryName(5, 3)).toBe('Mini');
    expect(optimaSizeSummaryName(3, 5)).toBe('Mini');
    expect(optimaSizeSummaryName(6, 4)).toBe('Свой размер');
  });
});

describe('optima module layout', () => {
  it('ромбом чередует поворот 90°', () => {
    expect(moduleTextureRotationDeg(0, 0, 'standard')).toBe(0);
    expect(moduleTextureRotationDeg(1, 0, 'standard')).toBe(0);
    expect(moduleTextureRotationDeg(0, 0, 'diamond')).toBe(0);
    expect(moduleTextureRotationDeg(1, 0, 'diamond')).toBe(90);
    expect(moduleTextureRotationDeg(0, 1, 'diamond')).toBe(90);
    expect(moduleTextureRotationDeg(1, 1, 'diamond')).toBe(0);
  });
});
