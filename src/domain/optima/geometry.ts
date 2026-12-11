import { clampIntegerMm } from '../numbers';
import {
  OPTIMA_KANT_WIDTH_MM,
  OPTIMA_MAX_MODULES,
  OPTIMA_MIN_MODULES,
  OPTIMA_MODULE_MM,
} from './constants';

export const clampOptimaModules = (value: number): number =>
  clampIntegerMm(value, OPTIMA_MIN_MODULES, OPTIMA_MAX_MODULES);

/** Габарит поля модулей без канта. */
export const fieldSizeMm = (count: number): number => clampOptimaModules(count) * OPTIMA_MODULE_MM;

/**
 * Наружный габарит: с кантом с каждой стороны +75 мм
 * → (n + 1) × 150.
 */
export const overallSizeMm = (count: number, hasKant: boolean): number => {
  const n = clampOptimaModules(count);
  return hasKant ? (n + 1) * OPTIMA_MODULE_MM : n * OPTIMA_MODULE_MM;
};

/**
 * Snap заказного размера (мм) к целому числу модулей.
 * С кантом: ближайший (n+1)×150; без канта: ближайший n×150.
 */
export const snapMmToModules = (sizeMm: number, hasKant: boolean): number => {
  if (!Number.isFinite(sizeMm) || sizeMm <= 0) return OPTIMA_MIN_MODULES;
  if (hasKant) {
    const n = Math.round(sizeMm / OPTIMA_MODULE_MM) - 1;
    return clampOptimaModules(n);
  }
  return clampOptimaModules(Math.round(sizeMm / OPTIMA_MODULE_MM));
};

export const modulesToOverallMm = (cols: number, rows: number, hasKant: boolean) => ({
  widthMm: overallSizeMm(cols, hasKant),
  lengthMm: overallSizeMm(rows, hasKant),
  fieldWidthMm: fieldSizeMm(cols),
  fieldLengthMm: fieldSizeMm(rows),
  kantWidthMm: hasKant ? OPTIMA_KANT_WIDTH_MM : 0,
});

export const kantCounts = (cols: number, rows: number, hasKant: boolean) => {
  if (!hasKant) {
    return { kant1: 0, kant2: 0, corners: 0 };
  }
  const c = clampOptimaModules(cols);
  const r = clampOptimaModules(rows);
  return {
    kant1: c + r,
    kant2: c + r,
    corners: 4,
  };
};
