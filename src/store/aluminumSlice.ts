import { refillByPattern, syncCarpetDimensions } from '../domain/aluminumConfig';
import { computeCableLayout, syncManualCableSettings } from '../domain/cableLayout';
import {
  buildStripsFromPattern,
  canInsertScraperAt,
  computeLayoutWidth,
  createStrip,
  derivePatternFromStrips,
  hasScraperAtStart,
  normalizeStrips,
  rebuildLayoutToTargetWidth,
  sanitizePatternForAutofill,
  SCRAPER_AT_START_WARNING,
} from '../domain/layoutRules';
import { clampCableCount, clampCableSpacing, clampCarpetLengthMm, clampCarpetWidthMm } from '../domain/numbers';
import { getOrderTargetDimensions } from '../domain/pitDimensions';
import { touchProject } from '../domain/projects';
import type { ModuleType, ProductConfig, Strip } from '../domain/types';
import { isAluminumConfig } from '../domain/types';
import type { AluminumSlice, SliceCreator } from './types';

/** Подбирает допустимые число тросов и шаг под текущую ширину ковра. */
const withValidManualCables = (config: ProductConfig, count?: number, spacingMm?: number): ProductConfig => ({
  ...config,
  ...syncManualCableSettings(config.totalLengthMm, count, spacingMm),
});

/** Новая раскладка. Комбинация передаётся только после автозаполнения; ручная правка её сбрасывает. */
const withStrips = (config: ProductConfig, strips: Strip[], layoutPattern?: ModuleType[]): ProductConfig => ({
  ...config,
  strips: normalizeStrips(strips),
  layoutPattern,
  autoFillEnabled: layoutPattern !== undefined,
});

export const createAluminumSlice: SliceCreator<AluminumSlice> = (set, get) => {
  const currentConfig = (): ProductConfig | undefined => {
    const { config } = get();
    return isAluminumConfig(config) ? config : undefined;
  };

  /** Меняет параметр заказа; для Optima Pro ничего не делает. */
  const patch = (change: (config: ProductConfig) => ProductConfig): void => {
    const config = currentConfig();
    if (config) set({ config: touchProject(change(config)) });
  };

  /** Меняет полотно с возможностью отмены. */
  const commitLayout = (config: ProductConfig, selectedStripId: string | undefined): void => {
    get().pushUndo();
    set({ config: touchProject(config), selectedStripId, stripActionWarning: undefined });
  };

  return {
    stripActionWarning: undefined,

    setDimensions: (partial) => {
      const config = currentConfig();
      if (!config) return;

      const { orderWidthMm = config.orderWidthMm, orderLengthMm = config.orderLengthMm } = partial;
      const dimensionSource = partial.dimensionSource ?? config.dimensionSource;
      let next = syncCarpetDimensions({
        ...config,
        dimensionSource,
        orderWidthMm: clampCarpetLengthMm(orderWidthMm),
        orderLengthMm: clampCarpetWidthMm(orderLengthMm),
        hasOuterKant: dimensionSource === 'pit' ? false : config.hasOuterKant,
      });

      const sourceChanged = partial.dimensionSource !== undefined;
      const lengthChanged = sourceChanged || partial.orderWidthMm !== undefined;
      const widthChanged = sourceChanged || partial.orderLengthMm !== undefined;

      if (lengthChanged) next = refillByPattern(next);
      if (widthChanged && next.cableLayoutMode === 'manual') {
        next = withValidManualCables(next, next.manualCableCount, next.manualCableSpacingMm);
      }
      commitLayout(next, lengthChanged ? next.strips[0]?.id : get().selectedStripId);
    },

    addStrip: (type) => {
      const config = currentConfig();
      if (!config) return false;

      const selectedIndex = config.strips.findIndex((item) => item.id === get().selectedStripId);
      const insertAt = selectedIndex >= 0 ? selectedIndex + 1 : config.strips.length;
      if (type === 'scraper' && !canInsertScraperAt(insertAt)) {
        set({
          stripActionWarning: 'Скребок нельзя поставить первым. Сначала добавьте Резину, Ворс или Щётку.',
        });
        return false;
      }

      const strip = createStrip(type);
      const next = withStrips(config, config.strips.toSpliced(insertAt, 0, strip));
      const targetWidth = getOrderTargetDimensions(config).totalWidthMm;
      if (computeLayoutWidth(next.strips) > targetWidth + 0.01) {
        set({
          stripActionWarning: `Не удалось добавить профиль: превышена заказная ширина ковра (${Math.round(targetWidth)} мм). Удалите лишние планки.`,
        });
        return false;
      }

      commitLayout(next, strip.id);
      return true;
    },

    removeStrip: (stripId) => {
      const config = currentConfig();
      if (!config) return;
      const strips = config.strips.filter((strip) => strip.id !== stripId);
      commitLayout(withStrips(config, strips), strips[0]?.id);
    },

    selectStrip: (selectedStripId) => set({ selectedStripId }),

    setSelectedStripType: (type) => {
      const config = currentConfig();
      const { selectedStripId } = get();
      if (!config || !selectedStripId) return;
      const strips = config.strips.map((strip) => (strip.id === selectedStripId ? { ...strip, type } : strip));
      if (hasScraperAtStart(strips)) {
        set({ stripActionWarning: SCRAPER_AT_START_WARNING });
        return;
      }
      commitLayout(withStrips(config, strips), selectedStripId);
    },

    applyPreset: ({ pattern }) => {
      const config = currentConfig();
      if (!config) return;
      const { strips } = buildStripsFromPattern(pattern, getOrderTargetDimensions(config).totalWidthMm);
      commitLayout(withStrips(config, strips, pattern), strips[0]?.id);
    },

    autoFillRemainder: () => {
      const config = currentConfig();
      if (!config) return;
      const pattern = sanitizePatternForAutofill(
        config.autoFillEnabled && config.layoutPattern?.length
          ? config.layoutPattern
          : derivePatternFromStrips(config.strips),
      );
      if (pattern.length === 0) {
        set({
          stripActionWarning:
            'Сначала соберите на полотне комбинацию профилей — она будет повторяться на всю ширину.',
        });
        return;
      }
      const strips = rebuildLayoutToTargetWidth(pattern, getOrderTargetDimensions(config).totalWidthMm);
      commitLayout(withStrips(config, strips, pattern), strips[0]?.id);
    },

    clearAllStrips: () => {
      const config = currentConfig();
      if (config) commitLayout(withStrips(config, []), undefined);
    },

    setFitToOrderSize: (fitToOrderSize) => patch((config) => ({ ...config, fitToOrderSize })),

    setNarrowWidthDiscountEnabled: (narrowWidthDiscountEnabled) =>
      patch((config) => ({ ...config, narrowWidthDiscountEnabled })),

    setHasOuterKant: (hasOuterKant) =>
      patch((config) => ({ ...config, hasOuterKant: config.dimensionSource === 'pit' ? false : hasOuterKant })),

    setCableLayout: (partial) =>
      patch((config) => {
        const next: ProductConfig = { ...config, ...partial };
        if (next.cableLayoutMode !== 'manual') return next;

        // При переходе в ручной режим стартуем с автоматической раскладки.
        if (config.cableLayoutMode !== 'manual') {
          const auto = computeCableLayout(config.totalLengthMm);
          return withValidManualCables(next, auto?.count, auto?.spacingsMm[0]);
        }
        const { manualCableCount, manualCableSpacingMm } = partial;
        return withValidManualCables(
          next,
          manualCableCount === undefined ? config.manualCableCount : clampCableCount(manualCableCount),
          manualCableSpacingMm === undefined ? config.manualCableSpacingMm : clampCableSpacing(manualCableSpacingMm),
        );
      }),
  };
};
