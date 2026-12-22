import { resolveCableLayout } from './cableLayout';
import { clampCarpetCount } from './carpetCount';
import { resolveLayoutDimensions, shouldFitSpacers } from './gapFit';
import { getKantMetrics, isOuterKantEnabled, resolveKantInnerSizeMm } from './kant';
import { countBushings, countPlugs } from './layoutRules';
import { moduleTypeOrder } from './moduleDefinitions';
import { getOrderTargetDimensions } from './pitDimensions';
import { getNarrowWidthDiscount, mapProfileGrades, MODULE_PRICES_PER_M2 } from './pricing';
import type { CalculationByType, CalculationResult, GradedPrice, ProductConfig } from './types';

export const MM2_TO_M2 = 1_000_000;

/** Полный расчёт алюминиевого заказа: размеры, комплектация, цена за все ковры. */
export const calculateConfig = (config: ProductConfig): CalculationResult => {
  const orderTarget = getOrderTargetDimensions(config);
  const fitToOrderSize = shouldFitSpacers(orderTarget.totalWidthMm, config.fitToOrderSize);
  const layout = resolveLayoutDimensions(config.strips, orderTarget.totalWidthMm, fitToOrderSize);
  const cableLayout = resolveCableLayout(config.totalLengthMm, {
    mode: config.cableLayoutMode ?? 'auto',
    manualCount: config.manualCableCount,
    manualSpacingMm: config.manualCableSpacingMm,
  });

  // Цена и комплектация одного ковра.
  const byType = moduleTypeOrder.map((type): CalculationByType => {
    const strips = config.strips.filter((strip) => strip.type === type);
    const areaM2 = strips.reduce((sum, strip) => sum + (strip.widthMm * config.totalLengthMm) / MM2_TO_M2, 0);
    const unitPrice = mapProfileGrades((grade) => MODULE_PRICES_PER_M2[grade][type]);
    return {
      type,
      count: strips.length,
      totalWidthMm: strips.reduce((sum, strip) => sum + strip.widthMm, 0),
      areaM2,
      unitPrice,
      price: mapProfileGrades((grade) => areaM2 * unitPrice[grade]),
    };
  });
  const subtotalPrice = mapProfileGrades((grade) => byType.reduce((sum, item) => sum + item.price[grade], 0));
  const discount = getNarrowWidthDiscount(
    config.narrowWidthDiscountEnabled ?? false,
    orderTarget.totalLengthMm,
    subtotalPrice,
  );

  // Дальше всё умножается на число одинаковых ковров.
  const carpetCount = clampCarpetCount(config.carpetCount ?? 1);
  const forAllCarpets = (price: GradedPrice): GradedPrice => mapProfileGrades((grade) => price[grade] * carpetCount);
  const kantInner = resolveKantInnerSizeMm(
    fitToOrderSize,
    layout.fitApplied,
    layout.effectiveWidthMm,
    layout.nominalWidthMm,
    config.totalLengthMm,
  );
  const kant = getKantMetrics(
    isOuterKantEnabled(config.hasOuterKant, config.dimensionSource),
    kantInner.alongPlanksMm,
    kantInner.alongProfileMm,
    carpetCount,
  );

  return {
    byType: byType.map((item) => ({
      ...item,
      count: item.count * carpetCount,
      areaM2: item.areaM2 * carpetCount,
      price: forAllCarpets(item.price),
    })),
    narrowWidthDiscountApplied: discount.applied,
    narrowWidthDiscountPercent: discount.percent,
    narrowWidthDiscountAmount: forAllCarpets(discount.amount),
    totalPrice: mapProfileGrades(
      (grade) => (subtotalPrice[grade] - discount.amount[grade]) * carpetCount + kant.price,
    ),
    carpetCount,
    plugCount: countPlugs(config.strips) * carpetCount,
    bushingCount: countBushings(config.strips.length, cableLayout?.count ?? 0) * carpetCount,
    cableLayout,
    orderTargetWidthMm: orderTarget.totalWidthMm,
    orderTargetLengthMm: orderTarget.totalLengthMm,
    nominalLayoutWidthMm: layout.nominalWidthMm,
    effectiveLayoutWidthMm: layout.effectiveWidthMm,
    remainderMm: layout.remainderMm,
    isUnderfilled: layout.remainderMm > 0,
    isOverfilled: layout.remainderMm < 0,
    fitToOrderSize,
    fitApplied: layout.fitApplied,
    fitAdjustmentMm: layout.fitAdjustmentMm,
    isFullyFitted: layout.isFullyFitted,
    kantEnabled: kant.enabled,
    kantWidthMm: kant.widthMm,
    kantOverallWidthMm: kant.overallWidthMm,
    kantOverallLengthMm: kant.overallLengthMm,
    kantLinearMeters: kant.linearMeters,
    kantUnitPrice: kant.unitPrice,
    kantPrice: kant.price,
  };
};

export const formatMoney = (value: number): string =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value);

export const formatNumber = (value: number, fractionDigits = 2): string =>
  new Intl.NumberFormat('ru-RU', { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(value);
