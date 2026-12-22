import { PIT_INSET_MM } from './constants';
import type { DimensionSource, ProductConfig } from './types';

export const effectiveCarpetDimension = (orderDimensionMm: number, source: DimensionSource): number =>
  source === 'pit' ? Math.max(0, orderDimensionMm - PIT_INSET_MM) : orderDimensionMm;

/** Габарит ковра по заказному размеру, до укладки планок. */
export const getOrderTargetDimensions = ({
  orderWidthMm,
  orderLengthMm,
  dimensionSource = 'carpet',
}: Pick<ProductConfig, 'orderWidthMm' | 'orderLengthMm' | 'dimensionSource'>): {
  totalWidthMm: number;
  totalLengthMm: number;
} => ({
  totalWidthMm: effectiveCarpetDimension(orderWidthMm, dimensionSource),
  totalLengthMm: effectiveCarpetDimension(orderLengthMm, dimensionSource),
});
