import { describe, expect, it } from 'vitest';
import { calculateOptima } from './calculate';
import { createOptimaProConfig } from './createConfig';
import { overallSizeMm, snapMmToModules } from './geometry';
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
});
