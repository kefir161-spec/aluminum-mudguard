import type { StateCreator } from 'zustand';
import type { OptimaColorId, OptimaModuleLayout, OptimaPresetId } from '../domain/optima/types';
import type { AnyProjectConfig, LayoutPreset, ModuleType, ProductConfig, ProductKind } from '../domain/types';

export type ViewTab = 'constructor' | 'drawing' | 'spec';

/** Размер изделия в терминах интерфейса: «Ширина» × «Длина». */
export type SizeMm = { widthMm?: number; lengthMm?: number };

type HistoryEntry = {
  config: AnyProjectConfig;
  selectedStripId?: string;
};

/** Открытый проект и действия, общие для обоих изделий. */
export type EditorSlice = {
  config: AnyProjectConfig;
  selectedStripId?: string;
  activeTab: ViewTab;
  undoStack: HistoryEntry[];
  setActiveTab: (tab: ViewTab) => void;
  /** Запоминает текущее состояние перед изменением, которое можно отменить. */
  pushUndo: () => void;
  undoLastChange: () => boolean;
  setProjectMeta: (key: 'projectName' | 'clientName' | 'managerName' | 'drawingComment', value: string) => void;
  setCarpetCount: (carpetCount: number) => void;
};

export type AluminumSlice = {
  /** Почему последнее действие с планками отклонено. */
  stripActionWarning?: string;
  setDimensions: (
    partial: Partial<Pick<ProductConfig, 'orderWidthMm' | 'orderLengthMm' | 'dimensionSource'>>,
  ) => void;
  addStrip: (type: ModuleType) => boolean;
  removeStrip: (stripId: string) => void;
  selectStrip: (stripId?: string) => void;
  setSelectedStripType: (type: ModuleType) => void;
  applyPreset: (preset: LayoutPreset) => void;
  autoFillRemainder: () => void;
  clearAllStrips: () => void;
  setFitToOrderSize: (fitToOrderSize: boolean) => void;
  setNarrowWidthDiscountEnabled: (narrowWidthDiscountEnabled: boolean) => void;
  setHasOuterKant: (hasOuterKant: boolean) => void;
  setCableLayout: (
    partial: Partial<Pick<ProductConfig, 'cableLayoutMode' | 'manualCableCount' | 'manualCableSpacingMm'>>,
  ) => void;
};

export type OptimaSlice = {
  setOptimaSizeMm: (size: SizeMm) => void;
  setOptimaHasKant: (hasKant: boolean) => void;
  setOptimaBaseColor: (color: OptimaColorId) => void;
  setOptimaBrushColor: (color: OptimaColorId) => void;
  setOptimaKantColor: (color: OptimaColorId) => void;
  setOptimaModuleLayout: (layout: OptimaModuleLayout) => void;
  paintOptimaModule: (col: number, row: number) => void;
  applyOptimaKitPreset: (presetId: Exclude<OptimaPresetId, 'custom'>) => void;
  clearOptimaPaint: () => void;
};

export type ProjectsSlice = {
  projects: AnyProjectConfig[];
  /** Незаконченные проекты каждого изделия — чтобы вернуться к ним при переключении. */
  kindDrafts: Partial<Record<ProductKind, AnyProjectConfig>>;
  switchProductKind: (kind: ProductKind) => void;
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

export type ConfiguratorState = EditorSlice & AluminumSlice & OptimaSlice & ProjectsSlice;

export type SliceCreator<Slice> = StateCreator<ConfiguratorState, [], [], Slice>;
