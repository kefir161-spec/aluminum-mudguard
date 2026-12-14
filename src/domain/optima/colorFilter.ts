import type { OptimaColorId } from './types';

/**
 * CSS-фильтры для перекраски серой фототекстуры под RAL.
 * Базовый кадр ≈ RAL 7037 — для него фильтр нейтральный.
 * RAL 8025 — тёмный шоколад SENSOR Avers (не бежевый 1019).
 */
export const optimaColorFilter = (colorId: OptimaColorId): string => {
  switch (colorId) {
    case 'ral9005':
      return 'brightness(0.35) contrast(1.15) saturate(0.4)';
    case 'ral8025':
      return 'brightness(0.42) sepia(0.95) hue-rotate(-28deg) saturate(2.5) contrast(1.2)';
    case 'ral7037':
    default:
      return 'none';
  }
};
