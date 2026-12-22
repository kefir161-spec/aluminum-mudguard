import { describe, expect, it } from 'vitest';
import { calculateConfig } from './calculations';
import {
  getOverallAreaM2,
  getProfileAreaM2,
  getGradeSurcharge,
  splitDisplayedPrice,
} from './priceDisplay';
import type { ProductConfig } from './types';
import { getStripNominalWidth } from './layoutRules';

const baseConfig = (): ProductConfig => {
  const pattern = ['rubber', 'pile'] as const;
  const strips = Array.from({ length: 30 }, (_, index) => ({
    id: `s${index}`,
    type: pattern[index % 2],
    widthMm: getStripNominalWidth(pattern[index % 2]),
  }));
  return {
    id: 'test',
    kind: 'aluminum',
    projectName: 'Test',
    orderWidthMm: 1000,
    orderLengthMm: 1500,
    totalWidthMm: 1000,
    totalLengthMm: 1500,
    dimensionSource: 'carpet',
    defaultStripWidthMm: 28.2,
    strips,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

describe('priceDisplay', () => {
  it('разделяет габарит и площадь профилей без смены прайса', () => {
    const calculation = calculateConfig(baseConfig());
    const overall = getOverallAreaM2(calculation);
    const profiles = getProfileAreaM2(calculation);
    expect(overall).toBeCloseTo(1.5, 3);
    expect(profiles).toBeLessThan(overall);
    expect(profiles).toBeGreaterThan(1);
    expect(getGradeSurcharge(calculation)).toBeGreaterThan(0);
    expect(calculation.totalPrice.standard).toBeCloseTo(20204, 0);
  });

  it('согласует цену ковра, количество и сумму в целых рублях', () => {
    const shown = splitDisplayedPrice(73030.761, 2);
    expect(shown.unit).toBe(36515);
    expect(shown.total).toBe(73030);
    expect(shown.unit * 2).toBe(shown.total);
  });
});
