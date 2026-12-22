import { MM2_TO_M2 } from './calculations';
import type { CalculationResult, ProfileGrade } from './types';

/** Площадь по габариту заказа (цель), м² — для пояснения, не для прайса. */
export const getOverallAreaM2 = (calculation: CalculationResult): number =>
  (calculation.orderTargetWidthMm * calculation.orderTargetLengthMm * calculation.carpetCount) /
  MM2_TO_M2;

/** Суммарная площадь профилей, м² — по ней считается стоимость вставок. */
export const getProfileAreaM2 = (calculation: CalculationResult): number =>
  calculation.byType.reduce((sum, row) => sum + row.areaM2, 0);

export const getGradePrice = (calculation: CalculationResult, grade: ProfileGrade): number =>
  calculation.totalPrice[grade];

export const getGradeSurcharge = (calculation: CalculationResult): number =>
  calculation.totalPrice.reinforced - calculation.totalPrice.standard;

export const PROFILE_GRADE_LABEL: Record<ProfileGrade, string> = {
  standard: 'Стандарт',
  reinforced: 'Усиленная',
};

/**
 * Подпись под суммой (аудит 17.12.2026, макет решения):
 * «без доставки» — явное условие; НДС/монтаж не утверждаем без коммерции.
 */
export const PRICE_WITHOUT_DELIVERY_NOTE = 'без доставки';

/** Целые рубли: цена одного ковра × количество = показанная сумма. */
export const splitDisplayedPrice = (
  total: number,
  count: number,
): { unit: number; total: number } => {
  const safeCount = Math.max(1, Math.round(count));
  const unit = Math.round(total / safeCount);
  return { unit, total: unit * safeCount };
};
