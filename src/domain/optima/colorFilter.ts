import type { OptimaColorId } from './types';

/**
 * CSS-фильтры для перекраски серой фототекстуры под RAL.
 * Базовый кадр ≈ RAL 7037 — для него фильтр нейтральный.
 */
export const optimaColorFilter = (colorId: OptimaColorId): string => {
  switch (colorId) {
    case 'ral9005':
      return 'brightness(0.35) contrast(1.15) saturate(0.4)';
    case 'ral8025':
      return 'sepia(0.55) hue-rotate(-18deg) saturate(1.35) brightness(0.85)';
    case 'ral7037':
    default:
      return 'none';
  }
};
