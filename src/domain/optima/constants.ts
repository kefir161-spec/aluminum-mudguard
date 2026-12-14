import type { OptimaColorDef, OptimaColorId } from './types';

export const OPTIMA_MODULE_MM = 150;
export const OPTIMA_KANT_WIDTH_MM = 75;
export const OPTIMA_CORNER_MM = 75;
export const OPTIMA_THICKNESS_MM = 22;

export const OPTIMA_MODULE_WEIGHT_KG = 0.1224;
export const OPTIMA_KANT_WEIGHT_KG = 0.0408;
export const OPTIMA_CORNER_WEIGHT_KG = 0.0143;

/** Минимум модулей по стороне. */
export const OPTIMA_MIN_MODULES = 1;
/** Практический верх без жёсткого ТЗ-лимита. */
export const OPTIMA_MAX_MODULES = 40;

export const OPTIMA_COLORS: Record<OptimaColorId, OptimaColorDef> = {
  ral9005: {
    id: 'ral9005',
    name: 'Чёрный',
    ral: 'RAL 9005',
    hex: '#0a0a0a',
    pricePerM2: 4528,
    kantPrice: 38,
    cornerPrice: 14,
  },
  ral7037: {
    id: 'ral7037',
    name: 'Серый',
    ral: 'RAL 7037',
    hex: '#4b4f54',
    pricePerM2: 4528,
    kantPrice: 38,
    cornerPrice: 14,
  },
  ral8025: {
    id: 'ral8025',
    name: 'Коричневый',
    ral: 'RAL 8025',
    /** Эталон: SENSOR Avers, тёмный шоколад (не бежевый RAL 1019). */
    hex: '#4a2c1a',
    pricePerM2: 4561,
    kantPrice: 39,
    cornerPrice: 14,
  },
};

export const OPTIMA_COLOR_ORDER: OptimaColorId[] = ['ral9005', 'ral7037', 'ral8025'];

export const OPTIMA_DEFAULT_COLOR: OptimaColorId = 'ral7037';
