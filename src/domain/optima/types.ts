/** Цвета Optima Pro из прайса. */
export type OptimaColorId = 'ral9005' | 'ral7037' | 'ral8025';

export type OptimaColorDef = {
  id: OptimaColorId;
  name: string;
  ral: string;
  /** CSS-цвет для фильтра/свотча. */
  hex: string;
  /** Розница ₽/м² с НДС (прайс 03.12.26). */
  pricePerM2: number;
  /** Розница кант ₽/шт. */
  kantPrice: number;
  /** Розница угол ₽/шт. */
  cornerPrice: number;
};

/** Ключ ячейки сетки: `col:row` (0-based). */
export type OptimaCellKey = string;

export type OptimaProConfig = {
  kind: 'optimaPro';
  id: string;
  projectName: string;
  clientName?: string;
  managerName?: string;
  drawingComment?: string;
  /** Число модулей вдоль UI «ширины» (orderLength / aluminum). */
  cols: number;
  /** Число модулей вдоль UI «длины» (orderWidth / aluminum). */
  rows: number;
  /** Наружный кант + углы. */
  hasKant: boolean;
  /** Базовый цвет новых/неперекрашенных модулей. */
  baseColor: OptimaColorId;
  /** Цвет кисти для покраски модулей. */
  brushColor: OptimaColorId;
  /** Перекраска отдельных модулей. */
  moduleColors: Record<OptimaCellKey, OptimaColorId>;
  /** Один цвет на весь периметр (кант + углы). */
  kantColor: OptimaColorId;
  carpetCount: number;
  createdAt: string;
  updatedAt: string;
};

export type OptimaPresetId = 'mini' | 'standard' | 'max' | 'custom';

export type OptimaBomLine = {
  id: string;
  name: string;
  unit: 'шт' | 'м2' | 'комплект';
  qty: number;
  unitPrice: number;
  price: number;
  colorId?: OptimaColorId;
};

export type OptimaCalculation = {
  cols: number;
  rows: number;
  hasKant: boolean;
  /** Габарит поля модулей без канта, мм. */
  fieldWidthMm: number;
  fieldLengthMm: number;
  /** Наружный габарит (с кантом, если включён), мм. */
  overallWidthMm: number;
  overallLengthMm: number;
  moduleCount: number;
  kant1Count: number;
  kant2Count: number;
  cornerCount: number;
  /** Площадь поля модулей, м² (без канта). */
  fieldAreaM2: number;
  weightKg: number;
  carpetCount: number;
  /** Раскладка модулей по цветам. */
  modulesByColor: Array<{ colorId: OptimaColorId; count: number; areaM2: number; price: number }>;
  kantPrice: number;
  cornerPrice: number;
  modulesPrice: number;
  /** Цена одного комплекта. */
  unitTotalPrice: number;
  /** Цена заказа с учётом числа ковров. */
  totalPrice: number;
  matchedPreset: OptimaPresetId;
  /** Если совпал готовый SKU — цена комплекта из прайса (за 1 ковёр). */
  kitUnitPrice?: number;
  usingKitPrice: boolean;
  lines: OptimaBomLine[];
};
