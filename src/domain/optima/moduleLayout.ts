import type { OptimaModuleLayout } from './types';

export const OPTIMA_MODULE_LAYOUTS: Array<{ id: OptimaModuleLayout; label: string }> = [
  { id: 'standard', label: 'Стандартная' },
  { id: 'diamond', label: 'Ромбом' },
];

export const isOptimaModuleLayout = (value: unknown): value is OptimaModuleLayout =>
  value === 'standard' || value === 'diamond';

/**
 * Поворот модуля для раскладки «ромбом»: шахматный 90° у соседних ячеек.
 * Кант/углы не затрагиваются.
 */
export const moduleTextureRotationDeg = (
  col: number,
  row: number,
  layout: OptimaModuleLayout = 'standard',
): number => (layout === 'diamond' && (col + row) % 2 === 1 ? 90 : 0);
