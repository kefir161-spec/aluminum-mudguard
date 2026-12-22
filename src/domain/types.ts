import type { CableLayout, CableLayoutMode } from './cableLayout';
import type { OptimaProConfig } from './optima/types';

export type { OptimaProConfig };

export type ModuleType = 'rubber' | 'pile' | 'brush' | 'scraper';

export type DimensionSource = 'carpet' | 'pit';

/** Исполнение алюминиевого профиля: определяет цену по прайсу. */
export type ProfileGrade = 'standard' | 'reinforced';

/** Величина в рублях, посчитанная для каждого исполнения профиля. */
export type GradedPrice = Record<ProfileGrade, number>;

export type ModuleDefinition = {
  shortName: string;
  description: string;
};

export type Strip = {
  id: string;
  type: ModuleType;
  widthMm: number;
};

export type ProductKind = 'aluminum' | 'optimaPro';

export type ProductConfig = {
  /** Алюминиевый режим (по умолчанию для старых сохранений). */
  kind?: 'aluminum';
  id: string;
  projectName: string;
  clientName?: string;
  managerName?: string;
  /** Комментарий заказчика/менеджера — выводится в левом нижнем углу чертежа. */
  drawingComment?: string;
  /** Заказной размер (ковёр или приямок — см. dimensionSource). */
  orderWidthMm: number;
  orderLengthMm: number;
  /** Эффективный размер ковра после вычета 10 мм для приямка. */
  totalWidthMm: number;
  totalLengthMm: number;
  dimensionSource: DimensionSource;
  layoutPattern?: ModuleType[];
  /** После автозаполнения — пересчитывать раскладку при смене ширины ковра. */
  autoFillEnabled?: boolean;
  cableLayoutMode?: CableLayoutMode;
  /** Ручной режим: число тросов вдоль длины ковра. */
  manualCableCount?: number;
  /** Ручной режим: шаг между тросами, мм. */
  manualCableSpacingMm?: number;
  /** Подогнать длину ковра сжатием и растяжением демпфер-проставок (4,5–5,5 мм). */
  fitToOrderSize?: boolean;
  /** Скидка −10 % при ширине ковра менее 1200 мм (только если включена вручную). */
  narrowWidthDiscountEnabled?: boolean;
  /** Число одинаковых ковров в заказе. */
  carpetCount?: number;
  /** Наружное алюминиевое обрамление (кант) 50 мм по периметру. */
  hasOuterKant?: boolean;
  strips: Strip[];
  /** Слот сравнения A/B в списке проектов (локально). */
  compareVariant?: 'A' | 'B';
  createdAt: string;
  updatedAt: string;
};

/** Проект любого режима конфигуратора. */
export type AnyProjectConfig = ProductConfig | OptimaProConfig;

export const isOptimaProConfig = (config: AnyProjectConfig): config is OptimaProConfig =>
  config.kind === 'optimaPro';

export const isAluminumConfig = (config: AnyProjectConfig): config is ProductConfig =>
  config.kind !== 'optimaPro';

export const getProjectKind = (config: AnyProjectConfig): ProductKind =>
  isOptimaProConfig(config) ? 'optimaPro' : 'aluminum';

export type LayoutPreset = {
  id: string;
  name: string;
  description: string;
  pattern: ModuleType[];
};

export type CalculationByType = {
  type: ModuleType;
  count: number;
  totalWidthMm: number;
  /** Площадь планок этого типа, без зазоров проставок. */
  areaM2: number;
  unitPrice: GradedPrice;
  price: GradedPrice;
};

export type CalculationResult = {
  narrowWidthDiscountApplied: boolean;
  narrowWidthDiscountPercent: number;
  narrowWidthDiscountAmount: GradedPrice;
  totalPrice: GradedPrice;
  byType: CalculationByType[];
  isUnderfilled: boolean;
  isOverfilled: boolean;
  plugCount: number;
  bushingCount: number;
  cableLayout: CableLayout | null;
  orderTargetWidthMm: number;
  orderTargetLengthMm: number;
  fitToOrderSize: boolean;
  fitApplied: boolean;
  fitAdjustmentMm: number;
  effectiveLayoutWidthMm: number;
  nominalLayoutWidthMm: number;
  remainderMm: number;
  isFullyFitted: boolean;
  /** Число одинаковых ковров, на которое умножен расчёт. */
  carpetCount: number;
  kantEnabled: boolean;
  kantWidthMm: number;
  /** Габарит с кантом по планкам (UI «длина»), мм. */
  kantOverallWidthMm: number;
  /** Габарит с кантом вдоль профиля (UI «ширина»), мм. */
  kantOverallLengthMm: number;
  kantLinearMeters: number;
  kantUnitPrice: number;
  kantPrice: number;
};
