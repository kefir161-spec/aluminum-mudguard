import { describe, expect, it } from 'vitest';
import {
  baseProjectName,
  cloneAsCompareVariant,
  formatPriceDelta,
} from './projectVariants';
import type { ProductConfig } from './types';

const sampleAluminum = (): ProductConfig => ({
  kind: 'aluminum',
  id: 'src',
  projectName: 'Вход',
  orderWidthMm: 1000,
  orderLengthMm: 1500,
  totalWidthMm: 1000,
  totalLengthMm: 1500,
  dimensionSource: 'carpet',
  defaultStripWidthMm: 22,
  strips: [{ id: 's1', type: 'rubber', widthMm: 22 }],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('projectVariants', () => {
  it('clones as compare variant with new id and slot', () => {
    const variant = cloneAsCompareVariant(sampleAluminum(), 'A');
    expect(variant.id).not.toBe('src');
    expect(variant.compareVariant).toBe('A');
    expect(variant.projectName).toBe('Вход — вариант A');
    if (variant.kind === 'optimaPro') throw new Error('expected aluminum');
    expect(variant.strips[0]?.id).not.toBe('s1');
    expect(variant.strips[0]?.type).toBe('rubber');
  });

  it('strips previous variant suffix from base name', () => {
    expect(baseProjectName('Вход — вариант B')).toBe('Вход');
  });

  it('formats price delta in plain language', () => {
    expect(formatPriceDelta(1000, 1250)).toContain('дороже');
    expect(formatPriceDelta(1250, 1000)).toContain('дешевле');
    expect(formatPriceDelta(1000, 1000)).toBe('одинаково');
  });
});
