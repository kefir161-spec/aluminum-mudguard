import { EXACT_SPACER_FIT_MIN_LENGTH_MM, MODULE_GAP_MM, SPACER_GAP_MAX_MM, SPACER_GAP_MIN_MM } from './constants';
import type { Strip } from './types';

export type ResolvedLayout = {
  /** Зазоры между соседними планками, сверху вниз. */
  gapSizesMm: number[];
  /** Габарит по планкам с номинальными зазорами. */
  nominalWidthMm: number;
  /** Габарит после подгонки проставками. */
  effectiveWidthMm: number;
  /** Сколько не хватает до заказа; отрицательное — перебор. */
  remainderMm: number;
  fitApplied: boolean;
  /** На сколько растянули (+) или стянули (−) полотно. */
  fitAdjustmentMm: number;
  isFullyFitted: boolean;
};

/** Суммарный ход проставок: ±0,5 мм на каждую. */
export const spacerFitLimitMm = (gapCount: number): number =>
  Math.max(0, gapCount) * (SPACER_GAP_MAX_MM - MODULE_GAP_MM);

/** Длина по ламелям больше 700 мм подгоняется проставками всегда. */
export const shouldFitSpacers = (carpetLengthMm: number, fitToOrderSize: boolean | undefined): boolean =>
  (fitToOrderSize ?? false) || carpetLengthMm > EXACT_SPACER_FIT_MIN_LENGTH_MM;

/**
 * Подгонка длины ковра сжатием и растяжением демпфер-проставок.
 * Нужная сумма делится поровну, каждая проставка остаётся в диапазоне 4,5–5,5 мм.
 */
export const resolveLayoutDimensions = (
  strips: Strip[],
  targetWidthMm: number,
  fitToOrder: boolean,
): ResolvedLayout => {
  const stripSumMm = strips.reduce((sum, strip) => sum + strip.widthMm, 0);
  const gapCount = Math.max(0, strips.length - 1);
  const nominalGapTotal = gapCount * MODULE_GAP_MM;
  const gapTotalMm = fitToOrder
    ? Math.min(gapCount * SPACER_GAP_MAX_MM, Math.max(gapCount * SPACER_GAP_MIN_MM, targetWidthMm - stripSumMm))
    : nominalGapTotal;

  const effectiveWidthMm = stripSumMm + gapTotalMm;
  const fitAdjustmentMm = gapTotalMm - nominalGapTotal;

  return {
    gapSizesMm: Array.from({ length: gapCount }, () => gapTotalMm / gapCount),
    nominalWidthMm: stripSumMm + nominalGapTotal,
    effectiveWidthMm,
    remainderMm: Math.round((targetWidthMm - effectiveWidthMm) * 10) / 10,
    fitApplied: Math.abs(fitAdjustmentMm) > 0.001,
    fitAdjustmentMm,
    isFullyFitted: Math.abs(targetWidthMm - effectiveWidthMm) < 0.05,
  };
};
