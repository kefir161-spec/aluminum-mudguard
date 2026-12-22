import { clampCarpetCount } from './carpetCount';
import { DEFAULT_PROJECT_NAME } from './constants';
import { clampDrawingComment } from './drawingComment';
import { normalizeStrips, rebuildLayoutToTargetWidth } from './layoutRules';
import { clampCarpetLengthMm, clampCarpetWidthMm } from './numbers';
import { getOrderTargetDimensions } from './pitDimensions';
import type { ProductConfig } from './types';

/** Пересчитывает габарит ковра из заказного размера (для приямка — с вычетом зазора). */
export const syncCarpetDimensions = (config: ProductConfig): ProductConfig => ({
  ...config,
  ...getOrderTargetDimensions(config),
});

export const createAluminumConfig = (projectName = DEFAULT_PROJECT_NAME.aluminum): ProductConfig => {
  const now = new Date().toISOString();
  return syncCarpetDimensions({
    kind: 'aluminum',
    id: crypto.randomUUID(),
    projectName,
    clientName: '',
    managerName: '',
    drawingComment: '',
    carpetCount: 1,
    orderWidthMm: 1000,
    orderLengthMm: 1500,
    totalWidthMm: 1000,
    totalLengthMm: 1500,
    dimensionSource: 'carpet',
    layoutPattern: ['rubber', 'pile'],
    cableLayoutMode: 'auto',
    fitToOrderSize: false,
    narrowWidthDiscountEnabled: false,
    autoFillEnabled: false,
    hasOuterKant: false,
    strips: [],
    createdAt: now,
    updatedAt: now,
  });
};

/** Приводит сохранённый проект (в том числе старых версий) к текущей схеме и допустимым значениям. */
export const normalizeAluminumConfig = (config: ProductConfig): ProductConfig => {
  const dimensionSource = config.dimensionSource ?? 'carpet';
  return syncCarpetDimensions({
    ...config,
    kind: 'aluminum',
    dimensionSource,
    orderWidthMm: clampCarpetLengthMm(config.orderWidthMm ?? config.totalWidthMm),
    orderLengthMm: clampCarpetWidthMm(config.orderLengthMm ?? config.totalLengthMm),
    cableLayoutMode: config.cableLayoutMode ?? 'auto',
    fitToOrderSize: config.fitToOrderSize ?? false,
    narrowWidthDiscountEnabled: config.narrowWidthDiscountEnabled ?? false,
    autoFillEnabled: config.autoFillEnabled ?? false,
    drawingComment: clampDrawingComment(config.drawingComment ?? ''),
    carpetCount: clampCarpetCount(config.carpetCount ?? 1),
    hasOuterKant: dimensionSource === 'pit' ? false : Boolean(config.hasOuterKant),
    strips: normalizeStrips(config.strips),
  });
};

/** После автозаполнения раскладка следует за размером ковра. */
export const refillByPattern = (config: ProductConfig): ProductConfig => {
  if (!config.autoFillEnabled || !config.layoutPattern?.length) return config;
  const { totalWidthMm } = getOrderTargetDimensions(config);
  return { ...config, strips: rebuildLayoutToTargetWidth(config.layoutPattern, totalWidthMm) };
};
