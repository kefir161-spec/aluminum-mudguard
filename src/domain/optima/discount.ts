/** Пороги объёмной скидки от розничной суммы заказа, ₽. */
export const OPTIMA_DISCOUNT_TIER_5_FROM = 30_000;
export const OPTIMA_DISCOUNT_TIER_15_FROM = 60_000;
export const OPTIMA_MANAGER_BONUS_FROM = 100_000;

export type OptimaDiscountInfo = {
  /** Розница до скидки. */
  subtotalPrice: number;
  discountPercent: 0 | 5 | 15;
  discountAmount: number;
  /** Итог после скидки. */
  totalPrice: number;
  /** Сумма > 100 000 ₽ — показать окно про доп. скидку у менеджера. */
  managerBonusEligible: boolean;
};

/** Скидка от общей розничной стоимости до применения скидки. */
export const resolveOptimaDiscount = (subtotalPrice: number): OptimaDiscountInfo => {
  const subtotal = Math.max(0, subtotalPrice);
  let discountPercent: 0 | 5 | 15 = 0;
  if (subtotal >= OPTIMA_DISCOUNT_TIER_15_FROM) discountPercent = 15;
  else if (subtotal >= OPTIMA_DISCOUNT_TIER_5_FROM) discountPercent = 5;

  const discountAmount = (subtotal * discountPercent) / 100;
  return {
    subtotalPrice: subtotal,
    discountPercent,
    discountAmount,
    totalPrice: subtotal - discountAmount,
    managerBonusEligible: subtotal > OPTIMA_MANAGER_BONUS_FROM,
  };
};
