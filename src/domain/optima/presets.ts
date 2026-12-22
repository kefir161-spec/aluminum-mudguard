import type { OptimaColorId, OptimaPresetId, OptimaProConfig } from './types';

export type OptimaKitPreset = {
  id: Exclude<OptimaPresetId, 'custom'>;
  shortName: string;
  name: string;
  cols: number;
  rows: number;
  /** Розница комплекта по цветам, ₽. */
  kitPriceByColor: Record<OptimaColorId, number>;
};

/**
 * Подписи габаритов как в прайсе; на схеме — «широкая» ориентация
 * (большая сторона по ширине), как на эталонных фото.
 */
export const OPTIMA_KIT_PRESETS: OptimaKitPreset[] = [
  {
    id: 'mini',
    shortName: 'Mini',
    name: 'Mini 600×900',
    cols: 5,
    rows: 3,
    kitPriceByColor: { ral9005: 2215, ral7037: 2215, ral8025: 2288 },
  },
  {
    id: 'standard',
    shortName: 'Standard',
    name: 'Standard 750×900',
    cols: 5,
    rows: 4,
    kitPriceByColor: { ral9005: 2840, ral7037: 2840, ral8025: 2933 },
  },
  {
    id: 'max',
    shortName: 'Max',
    name: 'Max 900×1200',
    cols: 7,
    rows: 5,
    kitPriceByColor: { ral9005: 4608, ral7037: 4608, ral8025: 4761 },
  },
];

export const matchOptimaPreset = (
  cols: number,
  rows: number,
  hasKant: boolean,
): OptimaPresetId => {
  if (!hasKant) return 'custom';
  const hit = OPTIMA_KIT_PRESETS.find(
    (preset) =>
      (preset.cols === cols && preset.rows === rows) ||
      (preset.cols === rows && preset.rows === cols),
  );
  return hit?.id ?? 'custom';
};

/** Готовый SKU: кант вкл, один цвет на всё, без перекраски ячеек. */
export const isUniformKitConfig = (config: OptimaProConfig): boolean => {
  if (!config.hasKant) return false;
  if (Object.keys(config.moduleColors).length > 0) return false;
  if (config.kantColor !== config.baseColor) return false;
  return matchOptimaPreset(config.cols, config.rows, true) !== 'custom';
};

export const findKitPreset = (cols: number, rows: number) =>
  OPTIMA_KIT_PRESETS.find(
    (preset) =>
      (preset.cols === cols && preset.rows === rows) ||
      (preset.cols === rows && preset.rows === cols),
  );

/** Название размера для сводки: пресет или ручной габарит. */
export const optimaSizeSummaryName = (cols: number, rows: number): string =>
  findKitPreset(cols, rows)?.shortName ?? 'Свой размер';
