import { snapMmToModules } from '../domain/optima/geometry';
import { optimaCellKey, pruneModuleColors } from '../domain/optima/paint';
import { OPTIMA_KIT_PRESETS } from '../domain/optima/presets';
import type { OptimaProConfig } from '../domain/optima/types';
import { touchProject } from '../domain/projects';
import { isOptimaProConfig } from '../domain/types';
import type { OptimaSlice, SliceCreator } from './types';

/** Убирает окраску ячеек, которых больше нет или которые совпали с базовым цветом. */
const withPrunedColors = (config: OptimaProConfig): OptimaProConfig => ({
  ...config,
  moduleColors: pruneModuleColors(config.moduleColors, config.cols, config.rows, config.baseColor),
});

export const createOptimaSlice: SliceCreator<OptimaSlice> = (set, get) => {
  /** Меняет проект Optima Pro; для алюминия ничего не делает. */
  const patch = (change: (config: OptimaProConfig) => OptimaProConfig, { undoable = false } = {}): void => {
    const { config, pushUndo } = get();
    if (!isOptimaProConfig(config)) return;
    const next = change(config);
    if (next === config) return;
    if (undoable) pushUndo();
    set({ config: touchProject(next) });
  };

  return {
    setOptimaSizeMm: ({ widthMm, lengthMm }) =>
      patch((config) =>
        withPrunedColors({
          ...config,
          cols: widthMm === undefined ? config.cols : snapMmToModules(widthMm, config.hasKant),
          rows: lengthMm === undefined ? config.rows : snapMmToModules(lengthMm, config.hasKant),
        }),
      ),

    setOptimaHasKant: (hasKant) => patch((config) => ({ ...config, hasKant })),

    setOptimaBaseColor: (color) =>
      patch((config) => withPrunedColors({ ...config, baseColor: color, brushColor: color })),

    setOptimaBrushColor: (brushColor) => patch((config) => ({ ...config, brushColor })),

    setOptimaKantColor: (kantColor) => patch((config) => ({ ...config, kantColor })),

    setOptimaModuleLayout: (moduleLayout) =>
      patch((config) => (config.moduleLayout === moduleLayout ? config : { ...config, moduleLayout })),

    paintOptimaModule: (col, row) =>
      patch(
        (config) => {
          if (col < 0 || row < 0 || col >= config.cols || row >= config.rows) return config;
          return withPrunedColors({
            ...config,
            moduleColors: { ...config.moduleColors, [optimaCellKey(col, row)]: config.brushColor },
          });
        },
        { undoable: true },
      ),

    applyOptimaKitPreset: (presetId) =>
      patch(
        (config) => {
          const preset = OPTIMA_KIT_PRESETS.find((item) => item.id === presetId);
          if (!preset) return config;
          return {
            ...config,
            cols: preset.cols,
            rows: preset.rows,
            hasKant: true,
            moduleColors: {},
            kantColor: config.baseColor,
          };
        },
        { undoable: true },
      ),

    clearOptimaPaint: () => patch((config) => ({ ...config, moduleColors: {} }), { undoable: true }),
  };
};
