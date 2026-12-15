type GapWarningContext = {
  fitToOrder?: boolean;
  fitApplied?: boolean;
  isFullyFitted?: boolean;
  remainderMm?: number;
  /** Суммарный ход демпфер-проставок, ±мм. */
  spacerFitLimitMm?: number;
};

const formatGapMm = (value: number): string =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(Math.abs(value));

/**
 * Краткое сообщение о незаполнении / переполнении для UI.
 * «Ширина по планкам» = сумма ширин профилей + зазоры (без растяжения под заказ).
 */
export const formatWidthGapWarning = (
  orderTargetWidthMm: number,
  nominalLayoutWidthMm: number,
  effectiveLayoutWidthMm: number,
  context: GapWarningContext = {},
): string | null => {
  const order = Math.round(orderTargetWidthMm);
  const nominal = Math.round(nominalLayoutWidthMm);
  const effective = Math.round(effectiveLayoutWidthMm);
  const profileWidth = context.fitApplied ? effective : nominal;
  const gapMm = order - profileWidth;

  if (context.fitApplied && context.isFullyFitted) {
    return null;
  }

  if (context.fitApplied && context.remainderMm !== undefined && context.remainderMm !== 0) {
    const amount = formatGapMm(context.remainderMm);
    return context.remainderMm > 0
      ? `Остаток после подгонки: ${amount} мм — хода проставок недостаточно. Согласуйте итоговый размер с заказчиком.`
      : `Переполнение после подгонки: ${amount} мм — хода проставок недостаточно. Согласуйте итоговый размер с заказчиком.`;
  }

  if (gapMm === 0) return null;

  const limitMm = context.spacerFitLimitMm ?? 0;

  if (gapMm > 0) {
    if (context.fitToOrder) {
      return `Остаток после подгонки: ${formatGapMm(gapMm)} мм — хода проставок недостаточно. Согласуйте итоговый размер с заказчиком.`;
    }
    if (gapMm <= limitMm + 0.05) {
      return `Не хватает ${formatGapMm(gapMm)} мм — в «Параметры» → «Размеры изделия» включите «Подогнать под размер заказчика».`;
    }
    return `Остаток ${formatGapMm(gapMm)} мм — подгонка проставками не перекроет разницу. Согласуйте итоговый размер с заказчиком.`;
  }

  const excess = formatGapMm(gapMm);
  if (context.fitToOrder) {
    return `Переполнение после подгонки: ${excess} мм — хода проставок недостаточно. Согласуйте итоговый размер с заказчиком.`;
  }
  if (Math.abs(gapMm) <= limitMm + 0.05) {
    return `Полотно больше заказа на ${excess} мм — в «Параметры» → «Размеры изделия» включите «Подогнать под размер заказчика».`;
  }
  return `Переполнение ${excess} мм — подгонка проставками не перекроет разницу. Согласуйте итоговый размер с заказчиком.`;
};
