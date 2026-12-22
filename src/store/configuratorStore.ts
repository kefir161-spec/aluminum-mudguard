import { create } from 'zustand';
import { computeCableLayout, syncManualCableSettings } from '../domain/cableLayout';
import { CABLE_EDGE_OFFSET_DEFAULT_MM } from '../domain/constants';
import {
  getOrderTargetDimensions,
  resolveCarpetDimensions,
} from '../domain/pitDimensions';
import {
  buildStripsFromPattern,
  canInsertScraperAt,
  computeLayoutWidth,
  createStrip,
  derivePatternFromStrips,
  getStripNominalWidth,
  hasScraperAtStart,
  normalizeStrips,
  rebuildLayoutToTargetWidth,
  sanitizePatternForAutofill,
  SCRAPER_AT_START_WARNING,
} from '../domain/layoutRules';
import { clampDrawingComment } from '../domain/drawingComment';
import { clampCarpetCount } from '../domain/carpetCount';
import {
  createOptimaProConfig,
  normalizeOptimaConfig,
  withOptimaUpdatedAt,
} from '../domain/optima/createConfig';
import { clampOptimaModules, snapMmToModules } from '../domain/optima/geometry';
import { OPTIMA_KIT_PRESETS } from '../domain/optima/presets';
import { optimaCellKey, pruneModuleColors } from '../domain/optima/paint';
import type { OptimaColorId, OptimaModuleLayout } from '../domain/optima/types';
import type {
  AnyProjectConfig,
  DimensionSource,
  LayoutPreset,
  ModuleType,
  ProductConfig,
  ProductKind,
  Strip,
} from '../domain/types';
import { getProjectKind, isAluminumConfig, isOptimaProConfig } from '../domain/types';
import {
  clampCableCount,
  clampCableEdgeOffset,
  clampCableSpacing,
  clampCarpetLengthMm,
  clampCarpetWidthMm,
  clampMm,
} from '../domain/numbers';
import { productionConstants } from '../domain/validation';
import { createDemoProjects, demoProjectIdSet } from '../data/demoProjects';
import { cloneAsCompareVariant } from '../domain/projectVariants';
import { deleteProjectById, loadStorage, upsertProject } from '../storage/projectStorage';

type ViewTab = 'constructor' | 'drawing' | 'spec';

type HistoryEntry = {
  config: AnyProjectConfig;
  selectedStripId?: string;
};

const MAX_UNDO = 40;

type StoreState = {
  config: AnyProjectConfig;
  selectedStripId?: string;
  activeTab: ViewTab;
  projects: AnyProjectConfig[];
  undoStack: HistoryEntry[];
  applyPresetWarning?: string;
  stripActionWarning?: string;
  setActiveTab: (tab: ViewTab) => void;
  undoLastChange: () => boolean;
  switchProductKind: (kind: ProductKind) => void;
  setProjectMeta: (
    key: 'projectName' | 'clientName' | 'managerName' | 'drawingComment',
    value: string,
  ) => void;
  setDimensions: (
    partial: Partial<
      Pick<
        ProductConfig,
        'orderWidthMm' | 'orderLengthMm' | 'defaultStripWidthMm' | 'dimensionSource' | 'cableEdgeOffsetMm'
      >
    >,
  ) => void;
  addStrip: (type: ModuleType, widthMm?: number, afterSelected?: boolean) => boolean;
  kindDrafts: Partial<Record<ProductKind, AnyProjectConfig>>;
  addMultipleStrips: (type: ModuleType, count: number) => void;
  removeStrip: (stripId: string) => void;
  selectStrip: (stripId?: string) => void;
  updateSelectedStrip: (partial: Partial<Pick<Strip, 'type' | 'widthMm'>>) => void;
  applyPreset: (preset: LayoutPreset) => void;
  autoFillRemainder: () => void;
  clearAllStrips: () => void;
  setFitToOrderSize: (fitToOrderSize: boolean) => void;
  setNarrowWidthDiscountEnabled: (narrowWidthDiscountEnabled: boolean) => void;
  setHasOuterKant: (hasOuterKant: boolean) => void;
  setCarpetCount: (carpetCount: number) => void;
  setCableLayout: (
    partial: Partial<
      Pick<ProductConfig, 'cableLayoutMode' | 'manualCableCount' | 'manualCableSpacingMm' | 'cableEdgeOffsetMm'>
    >,
  ) => void;
  setOptimaGrid: (partial: { cols?: number; rows?: number }) => void;
  setOptimaSizeMm: (partial: { widthMm?: number; lengthMm?: number }) => void;
  setOptimaHasKant: (hasKant: boolean) => void;
  setOptimaBaseColor: (color: OptimaColorId) => void;
  setOptimaBrushColor: (color: OptimaColorId) => void;
  setOptimaKantColor: (color: OptimaColorId) => void;
  setOptimaModuleLayout: (layout: OptimaModuleLayout) => void;
  paintOptimaModule: (col: number, row: number) => void;
  applyOptimaKitPreset: (presetId: 'mini' | 'standard' | 'max') => void;
  clearOptimaPaint: () => void;
  newProject: (projectName?: string) => void;
  saveCurrentProject: () => void;
  /** Черновик покупателя: пишет текущий конфиг без смены updatedAt. */
  persistDraft: () => void;
  /** Снимок текущего проекта в слот A/B (локально, без смены открытого). */
  saveAsVariant: (slot: 'A' | 'B') => void;
  loadProject: (projectId: string) => void;
  deleteProject: (projectId: string) => void;
  loadDemoProjects: () => void;
};

const syncOrderDimensions = (config: ProductConfig): ProductConfig => {
  const source = config.dimensionSource ?? 'carpet';
  const carpet = resolveCarpetDimensions(config.orderWidthMm, config.orderLengthMm, source);
  return {
    ...config,
    totalWidthMm: carpet.totalWidthMm,
    totalLengthMm: carpet.totalLengthMm,
  };
};

const normalizeAluminumConfig = (config: ProductConfig): ProductConfig => {
  const dimensionSource: DimensionSource = config.dimensionSource ?? 'carpet';
  const orderWidthMm = config.orderWidthMm ?? config.totalWidthMm;
  const orderLengthMm = config.orderLengthMm ?? config.totalLengthMm;

  return syncOrderDimensions({
    ...config,
    kind: 'aluminum',
    dimensionSource,
    orderWidthMm: clampCarpetLengthMm(orderWidthMm),
    orderLengthMm: clampCarpetWidthMm(orderLengthMm),
    cableEdgeOffsetMm: config.cableEdgeOffsetMm ?? CABLE_EDGE_OFFSET_DEFAULT_MM,
    cableLayoutMode: config.cableLayoutMode ?? 'auto',
    defaultStripWidthMm: config.defaultStripWidthMm ?? productionConstants.defaultStripWidthMm,
    fitToOrderSize: config.fitToOrderSize ?? false,
    narrowWidthDiscountEnabled: config.narrowWidthDiscountEnabled ?? false,
    autoFillEnabled: config.autoFillEnabled ?? false,
    drawingComment: clampDrawingComment(config.drawingComment ?? ''),
    carpetCount: clampCarpetCount(config.carpetCount ?? 1),
    hasOuterKant: dimensionSource === 'pit' ? false : Boolean(config.hasOuterKant),
    strips: normalizeStrips(config.strips),
  });
};

const normalizeAny = (config: AnyProjectConfig): AnyProjectConfig =>
  isOptimaProConfig(config) ? normalizeOptimaConfig(config) : normalizeAluminumConfig(config);

const applyPatternToWidth = (config: ProductConfig): ProductConfig => {
  const pattern = config.layoutPattern;
  if (!config.autoFillEnabled || !pattern?.length) return config;
  const targetWidth = getOrderTargetDimensions(config).totalWidthMm;
  return { ...config, strips: rebuildLayoutToTargetWidth(pattern, targetWidth) };
};

const createAluminumProject = (): ProductConfig => {
  const now = new Date().toISOString();
  const orderWidthMm = 1000;
  const orderLengthMm = 1500;
  const dimensionSource = 'carpet' as const;
  const carpet = resolveCarpetDimensions(orderWidthMm, orderLengthMm, dimensionSource);

  return {
    kind: 'aluminum',
    id: crypto.randomUUID(),
    projectName: 'Новый проект',
    clientName: '',
    managerName: '',
    drawingComment: '',
    carpetCount: 1,
    orderWidthMm,
    orderLengthMm,
    totalWidthMm: carpet.totalWidthMm,
    totalLengthMm: carpet.totalLengthMm,
    dimensionSource,
    defaultStripWidthMm: productionConstants.defaultStripWidthMm,
    layoutPattern: ['rubber', 'pile'],
    cableEdgeOffsetMm: CABLE_EDGE_OFFSET_DEFAULT_MM,
    cableLayoutMode: 'auto',
    fitToOrderSize: false,
    narrowWidthDiscountEnabled: false,
    autoFillEnabled: false,
    hasOuterKant: false,
    strips: [],
    createdAt: now,
    updatedAt: now,
  };
};

const withAluminumUpdatedAt = (config: ProductConfig): ProductConfig => ({
  ...config,
  updatedAt: new Date().toISOString(),
});

const touchConfig = (config: AnyProjectConfig): AnyProjectConfig =>
  isOptimaProConfig(config) ? withOptimaUpdatedAt(config) : withAluminumUpdatedAt(config);

const createDefaultProject = () => createAluminumProject();

const initialStorage = loadStorage();
const initialRaw =
  initialStorage.projects.find((item) => item.id === initialStorage.lastOpenedProjectId) ??
  initialStorage.projects[0] ??
  createDefaultProject();
const initialProject = normalizeAny(initialRaw);

export const useConfiguratorStore = create<StoreState>((set, get) => {
  const pushUndo = () => {
    const { config, selectedStripId, undoStack } = get();
    set({
      undoStack: [...undoStack, { config, selectedStripId }].slice(-MAX_UNDO),
    });
  };

  return {
  config: initialProject,
  selectedStripId: isAluminumConfig(initialProject) ? initialProject.strips[0]?.id : undefined,
  activeTab: 'constructor',
  projects: initialStorage.projects.map(normalizeAny),
  kindDrafts: {},
  undoStack: [],
  applyPresetWarning: undefined,
  stripActionWarning: undefined,

  setActiveTab: (activeTab) => set({ activeTab }),

  undoLastChange: () => {
    const { undoStack } = get();
    if (undoStack.length === 0) return false;
    const previous = undoStack[undoStack.length - 1];
    set({
      config: previous.config,
      selectedStripId: previous.selectedStripId,
      undoStack: undoStack.slice(0, -1),
      stripActionWarning: undefined,
      applyPresetWarning: undefined,
    });
    return true;
  },

  switchProductKind: (kind) => {
    const state = get();
    const current = state.config;
    const currentKind = getProjectKind(current);
    if (currentKind === kind) return;

    const drafts: Partial<Record<ProductKind, AnyProjectConfig>> = {
      ...state.kindDrafts,
      [currentKind]: current,
    };
    const restored = drafts[kind];
    if (restored) {
      const next = normalizeAny(restored);
      set({
        config: next,
        kindDrafts: drafts,
        selectedStripId: isAluminumConfig(next) ? next.strips[0]?.id : undefined,
        undoStack: [],
        stripActionWarning: undefined,
        applyPresetWarning: undefined,
        activeTab: 'constructor',
      });
      return;
    }

    const name = current.projectName?.trim();
    if (kind === 'optimaPro') {
      const project = createOptimaProConfig(
        name && !name.startsWith('Новый') ? name : 'Новый проект Optima Pro',
      );
      set({
        config: project,
        kindDrafts: drafts,
        selectedStripId: undefined,
        undoStack: [],
        stripActionWarning: undefined,
        applyPresetWarning: undefined,
        activeTab: 'constructor',
      });
      return;
    }
    const project = createAluminumProject();
    if (name && !name.includes('Optima')) project.projectName = name;
    set({
      config: project,
      kindDrafts: drafts,
      selectedStripId: undefined,
      undoStack: [],
      stripActionWarning: undefined,
      applyPresetWarning: undefined,
      activeTab: 'constructor',
    });
  },

  setProjectMeta: (key, value) =>
    set((state) => ({
      config: touchConfig({
        ...state.config,
        [key]: key === 'drawingComment' ? clampDrawingComment(value) : value,
      }),
    })),

  setDimensions: (partial) => {
    if (!isAluminumConfig(get().config)) return;
    pushUndo();
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      const next = { ...state.config, ...partial };
      if (partial.orderWidthMm !== undefined) next.orderWidthMm = clampCarpetLengthMm(partial.orderWidthMm);
      if (partial.orderLengthMm !== undefined) next.orderLengthMm = clampCarpetWidthMm(partial.orderLengthMm);
      if (partial.defaultStripWidthMm !== undefined) next.defaultStripWidthMm = clampMm(partial.defaultStripWidthMm);
      if (partial.cableEdgeOffsetMm !== undefined) {
        next.cableEdgeOffsetMm = clampCableEdgeOffset(partial.cableEdgeOffsetMm);
      }
      if (partial.dimensionSource !== undefined) {
        next.dimensionSource = partial.dimensionSource;
        if (partial.dimensionSource === 'pit') next.hasOuterKant = false;
      }

      const synced = syncOrderDimensions(next);
      const widthChanged = partial.orderWidthMm !== undefined || partial.dimensionSource !== undefined;
      const lengthChanged = partial.orderLengthMm !== undefined || partial.dimensionSource !== undefined;
      let refilled = widthChanged ? applyPatternToWidth(synced) : synced;

      if (lengthChanged && refilled.cableLayoutMode === 'manual') {
        const cableSync = syncManualCableSettings(
          refilled.totalLengthMm,
          refilled.manualCableCount,
          refilled.manualCableSpacingMm,
        );
        if (cableSync) refilled = { ...refilled, ...cableSync };
      }

      return {
        config: withAluminumUpdatedAt(refilled),
        selectedStripId: widthChanged ? refilled.strips[0]?.id : state.selectedStripId,
      };
    });
  },

  addStrip: (type, _widthMm, afterSelected = true) => {
    const state = get();
    if (!isAluminumConfig(state.config)) return false;
    const strip = createStrip(type);
    const strips = [...state.config.strips];
    const selectedIndex = strips.findIndex((item) => item.id === state.selectedStripId);
    const preferredInsertAt = afterSelected && selectedIndex >= 0 ? selectedIndex + 1 : strips.length;
    if (type === 'scraper' && !canInsertScraperAt(preferredInsertAt)) {
      set({
        stripActionWarning:
          'Скребок нельзя поставить первым. Сначала добавьте Резину, Ворс или Щётку.',
      });
      return false;
    }
    strips.splice(preferredInsertAt, 0, strip);
    const normalized = normalizeStrips(strips);
    const targetWidth = getOrderTargetDimensions(state.config).totalWidthMm;
    if (computeLayoutWidth(normalized) > targetWidth + 0.01) {
      set({
        stripActionWarning: `Не удалось добавить профиль: превышена заказная ширина ковра (${Math.round(targetWidth)} мм). Удалите лишние планки.`,
      });
      return false;
    }
    pushUndo();
    set({
      config: withAluminumUpdatedAt(
        syncOrderDimensions({
          ...state.config,
          strips: normalized,
          layoutPattern: undefined,
          autoFillEnabled: false,
        }),
      ),
      selectedStripId: strip.id,
      stripActionWarning: undefined,
    });
    return true;
  },

  addMultipleStrips: (type, count) => {
    if (!isAluminumConfig(get().config)) return;
    pushUndo();
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      const strips = [...state.config.strips];
      const addCount = Math.max(1, count);
      const targetWidth = getOrderTargetDimensions(state.config).totalWidthMm;
      for (let index = 0; index < addCount; index += 1) {
        if (type === 'scraper' && strips.length === 0) {
          return {
            stripActionWarning:
              'Скребок нельзя поставить первым. Сначала добавьте Резину, Ворс или Щётку.',
          };
        }
        strips.push(createStrip(type));
        if (computeLayoutWidth(normalizeStrips(strips)) > targetWidth + 0.01) {
          return {
            stripActionWarning: `Не удалось добавить профили: превышена заказная ширина ковра (${Math.round(targetWidth)} мм).`,
          };
        }
      }
      return {
        config: withAluminumUpdatedAt(
          syncOrderDimensions({
            ...state.config,
            strips: normalizeStrips(strips),
            layoutPattern: undefined,
            autoFillEnabled: false,
          }),
        ),
        stripActionWarning: undefined,
      };
    });
  },

  removeStrip: (stripId) => {
    if (!isAluminumConfig(get().config)) return;
    pushUndo();
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      const strips = state.config.strips.filter((strip) => strip.id !== stripId);
      return {
        config: withAluminumUpdatedAt(
          syncOrderDimensions({
            ...state.config,
            strips: normalizeStrips(strips),
            layoutPattern: undefined,
            autoFillEnabled: false,
          }),
        ),
        selectedStripId: strips[0]?.id,
        stripActionWarning: undefined,
      };
    });
  },

  selectStrip: (selectedStripId) => set({ selectedStripId }),

  updateSelectedStrip: (partial) => {
    if (!isAluminumConfig(get().config) || !get().selectedStripId) return;
    pushUndo();
    set((state) => {
      if (!isAluminumConfig(state.config) || !state.selectedStripId) return state;
      const strips = state.config.strips.map((strip) => {
        if (strip.id !== state.selectedStripId) return strip;
        const nextType = partial.type ?? strip.type;
        return { ...strip, ...partial, type: nextType, widthMm: getStripNominalWidth(nextType) };
      });
      if (hasScraperAtStart(strips)) {
        return { stripActionWarning: SCRAPER_AT_START_WARNING };
      }
      return {
        config: withAluminumUpdatedAt(
          syncOrderDimensions({
            ...state.config,
            strips: normalizeStrips(strips),
            layoutPattern: undefined,
            autoFillEnabled: false,
          }),
        ),
        stripActionWarning: undefined,
      };
    });
  },

  applyPreset: (preset) => {
    if (!isAluminumConfig(get().config)) return;
    pushUndo();
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      const targetWidth = getOrderTargetDimensions(state.config).totalWidthMm;
      const { strips, warning } = buildStripsFromPattern(preset.pattern, targetWidth);
      return {
        config: withAluminumUpdatedAt(
          syncOrderDimensions({
            ...state.config,
            strips,
            layoutPattern: preset.pattern,
            autoFillEnabled: true,
          }),
        ),
        selectedStripId: strips[0]?.id,
        applyPresetWarning: warning,
      };
    });
  },

  autoFillRemainder: () => {
    const state = get();
    if (!isAluminumConfig(state.config)) return;
    const rawPattern =
      state.config.autoFillEnabled && state.config.layoutPattern?.length
        ? state.config.layoutPattern
        : derivePatternFromStrips(state.config.strips);
    const pattern = sanitizePatternForAutofill(rawPattern);
    if (pattern.length === 0) {
      set({
        stripActionWarning:
          'Сначала соберите на полотне комбинацию профилей — она будет повторяться на всю ширину.',
      });
      return;
    }
    pushUndo();
    const targetWidth = getOrderTargetDimensions(state.config).totalWidthMm;
    const strips = rebuildLayoutToTargetWidth(pattern, targetWidth);
    set({
      config: withAluminumUpdatedAt(
        syncOrderDimensions({
          ...state.config,
          strips,
          layoutPattern: pattern,
          autoFillEnabled: true,
        }),
      ),
      selectedStripId: strips[0]?.id,
      stripActionWarning: undefined,
    });
  },

  clearAllStrips: () => {
    if (!isAluminumConfig(get().config)) return;
    pushUndo();
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      return {
        config: withAluminumUpdatedAt({
          ...state.config,
          strips: [],
          layoutPattern: undefined,
          autoFillEnabled: false,
        }),
        selectedStripId: undefined,
        stripActionWarning: undefined,
      };
    });
  },

  setFitToOrderSize: (fitToOrderSize) =>
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      return { config: withAluminumUpdatedAt({ ...state.config, fitToOrderSize }) };
    }),

  setNarrowWidthDiscountEnabled: (narrowWidthDiscountEnabled) =>
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      return { config: withAluminumUpdatedAt({ ...state.config, narrowWidthDiscountEnabled }) };
    }),

  setHasOuterKant: (hasOuterKant) =>
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      return {
        config: withAluminumUpdatedAt({
          ...state.config,
          hasOuterKant: state.config.dimensionSource === 'pit' ? false : hasOuterKant,
        }),
      };
    }),

  setCarpetCount: (carpetCount) =>
    set((state) => ({
      config: touchConfig({ ...state.config, carpetCount: clampCarpetCount(carpetCount) }),
    })),

  setCableLayout: (partial) =>
    set((state) => {
      if (!isAluminumConfig(state.config)) return state;
      const switchingToManual =
        partial.cableLayoutMode === 'manual' && state.config.cableLayoutMode !== 'manual';
      const length = state.config.totalLengthMm;
      const next: ProductConfig = {
        ...state.config,
        ...partial,
        cableLayoutMode: partial.cableLayoutMode ?? state.config.cableLayoutMode ?? 'auto',
      };
      if (switchingToManual) {
        const autoLayout = computeCableLayout(length);
        const synced = syncManualCableSettings(length, autoLayout?.count, autoLayout?.spacingsMm[0]);
        if (synced) {
          next.manualCableCount = synced.manualCableCount;
          next.manualCableSpacingMm = synced.manualCableSpacingMm;
        }
      } else if (next.cableLayoutMode === 'manual') {
        const synced = syncManualCableSettings(
          length,
          partial.manualCableCount !== undefined
            ? clampCableCount(partial.manualCableCount)
            : next.manualCableCount,
          partial.manualCableSpacingMm !== undefined
            ? clampCableSpacing(partial.manualCableSpacingMm)
            : next.manualCableSpacingMm,
        );
        if (synced) {
          next.manualCableCount = synced.manualCableCount;
          next.manualCableSpacingMm = synced.manualCableSpacingMm;
        }
      }
      return { config: withAluminumUpdatedAt(next) };
    }),

  setOptimaGrid: (partial) =>
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      const cols = clampOptimaModules(partial.cols ?? state.config.cols);
      const rows = clampOptimaModules(partial.rows ?? state.config.rows);
      return {
        config: withOptimaUpdatedAt({
          ...state.config,
          cols,
          rows,
          moduleColors: pruneModuleColors(
            state.config.moduleColors,
            cols,
            rows,
            state.config.baseColor,
          ),
        }),
      };
    }),

  setOptimaSizeMm: (partial) =>
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      const cols =
        partial.widthMm !== undefined
          ? snapMmToModules(partial.widthMm, state.config.hasKant)
          : state.config.cols;
      const rows =
        partial.lengthMm !== undefined
          ? snapMmToModules(partial.lengthMm, state.config.hasKant)
          : state.config.rows;
      return {
        config: withOptimaUpdatedAt({
          ...state.config,
          cols,
          rows,
          moduleColors: pruneModuleColors(
            state.config.moduleColors,
            cols,
            rows,
            state.config.baseColor,
          ),
        }),
      };
    }),

  setOptimaHasKant: (hasKant) =>
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      return { config: withOptimaUpdatedAt({ ...state.config, hasKant }) };
    }),

  setOptimaBaseColor: (color) =>
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      return {
        config: withOptimaUpdatedAt({
          ...state.config,
          baseColor: color,
          brushColor: color,
          moduleColors: pruneModuleColors(state.config.moduleColors, state.config.cols, state.config.rows, color),
        }),
      };
    }),

  setOptimaBrushColor: (color) =>
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      return { config: withOptimaUpdatedAt({ ...state.config, brushColor: color }) };
    }),

  setOptimaKantColor: (color) =>
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      return { config: withOptimaUpdatedAt({ ...state.config, kantColor: color }) };
    }),

  setOptimaModuleLayout: (layout) =>
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      if (state.config.moduleLayout === layout) return state;
      return { config: withOptimaUpdatedAt({ ...state.config, moduleLayout: layout }) };
    }),

  paintOptimaModule: (col, row) => {
    const state = get();
    if (!isOptimaProConfig(state.config)) return;
    if (col < 0 || row < 0 || col >= state.config.cols || row >= state.config.rows) return;
    pushUndo();
    const key = optimaCellKey(col, row);
    const nextColors = { ...state.config.moduleColors };
    if (state.config.brushColor === state.config.baseColor) {
      delete nextColors[key];
    } else {
      nextColors[key] = state.config.brushColor;
    }
    set({
      config: withOptimaUpdatedAt({
        ...state.config,
        moduleColors: pruneModuleColors(
          nextColors,
          state.config.cols,
          state.config.rows,
          state.config.baseColor,
        ),
      }),
    });
  },

  applyOptimaKitPreset: (presetId) => {
    if (!isOptimaProConfig(get().config)) return;
    pushUndo();
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      const preset = OPTIMA_KIT_PRESETS.find((item) => item.id === presetId);
      if (!preset) return state;
      return {
        config: withOptimaUpdatedAt({
          ...state.config,
          cols: preset.cols,
          rows: preset.rows,
          hasKant: true,
          moduleColors: {},
          kantColor: state.config.baseColor,
        }),
      };
    });
  },

  clearOptimaPaint: () => {
    if (!isOptimaProConfig(get().config)) return;
    pushUndo();
    set((state) => {
      if (!isOptimaProConfig(state.config)) return state;
      return { config: withOptimaUpdatedAt({ ...state.config, moduleColors: {} }) };
    });
  },

  newProject: (projectName) => {
    const kind = getProjectKind(get().config);
    if (kind === 'optimaPro') {
      const project = createOptimaProConfig(projectName?.trim() || 'Новый проект Optima Pro');
      set({
        config: project,
        selectedStripId: undefined,
        undoStack: [],
        stripActionWarning: undefined,
        applyPresetWarning: undefined,
      });
      return;
    }
    const project = createAluminumProject();
    const trimmedName = projectName?.trim();
    if (trimmedName) project.projectName = trimmedName;
    set({
      config: project,
      selectedStripId: undefined,
      undoStack: [],
      stripActionWarning: undefined,
      applyPresetWarning: undefined,
    });
  },


  saveCurrentProject: () => {
    const saved = touchConfig(get().config);
    upsertProject(saved);
    set((state) => ({
      config: saved,
      projects: [saved, ...state.projects.filter((item) => item.id !== saved.id)],
    }));
  },

  persistDraft: () => {
    const current = get().config;
    upsertProject(current);
    set((state) => ({
      projects: [current, ...state.projects.filter((item) => item.id !== current.id)],
    }));
  },

  saveAsVariant: (slot) => {
    const state = get();
    const kind = getProjectKind(state.config);
    const variant = cloneAsCompareVariant(state.config, slot);
    const obsoleteIds = state.projects
      .filter((project) => getProjectKind(project) === kind && project.compareVariant === slot)
      .map((project) => project.id);
    obsoleteIds.forEach((id) => deleteProjectById(id));
    upsertProject(variant);
    set({
      projects: [
        variant,
        ...state.projects.filter(
          (project) =>
            project.id !== variant.id &&
            !(getProjectKind(project) === kind && project.compareVariant === slot),
        ),
      ],
    });
  },

  loadProject: (projectId) =>
    set((state) => {
      const project = state.projects.find((item) => item.id === projectId);
      if (!project) return state;
      const normalized = normalizeAny(project);
      return {
        config: normalized,
        selectedStripId: isAluminumConfig(normalized) ? normalized.strips[0]?.id : undefined,
        undoStack: [],
        stripActionWarning: undefined,
        applyPresetWarning: undefined,
      };
    }),

  deleteProject: (projectId) =>
    set((state) => {
      deleteProjectById(projectId);
      const projects = state.projects.filter((project) => project.id !== projectId);
      const config =
        state.config.id === projectId
          ? normalizeAny(projects[0] ?? createDefaultProject())
          : state.config;
      return {
        projects,
        config,
        selectedStripId: isAluminumConfig(config) ? config.strips[0]?.id : undefined,
      };
    }),

  loadDemoProjects: () =>
    set((state) => {
      const demos = createDemoProjects().map(normalizeAluminumConfig);
      const demoNames = new Set(demos.map((demo) => demo.projectName));
      const otherProjects = state.projects.filter(
        (project) => !demoProjectIdSet.has(project.id) && !demoNames.has(project.projectName),
      );
      const demosAlreadyPresent = demos.every((demo) =>
        state.projects.some((project) => project.id === demo.id),
      );
      const noDuplicateNames =
        state.projects.filter((project) => demoNames.has(project.projectName)).length ===
        demos.length;
      if (demosAlreadyPresent && noDuplicateNames) return state;
      return { projects: [...demos, ...otherProjects] };
    }),
  };
});
