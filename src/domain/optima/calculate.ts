import { clampCarpetCount } from '../carpetCount';
import {
  OPTIMA_COLORS,
  OPTIMA_COLOR_ORDER,
  OPTIMA_CORNER_WEIGHT_KG,
  OPTIMA_KANT_WEIGHT_KG,
  OPTIMA_MODULE_MM,
  OPTIMA_MODULE_WEIGHT_KG,
} from './constants';
import { kantCounts, modulesToOverallMm } from './geometry';
import { countModulesByColor } from './paint';
import { resolveOptimaDiscount } from './discount';
import { findKitPreset, isUniformKitConfig, matchOptimaPreset } from './presets';
import type { OptimaBomLine, OptimaCalculation, OptimaProConfig } from './types';

const MM2_TO_M2 = 1_000_000;

export const calculateOptima = (config: OptimaProConfig): OptimaCalculation => {
  const carpetCount = clampCarpetCount(config.carpetCount ?? 1);
  const sizes = modulesToOverallMm(config.cols, config.rows, config.hasKant);
  const edges = kantCounts(config.cols, config.rows, config.hasKant);
  const moduleCount = config.cols * config.rows;
  const colorCounts = countModulesByColor(config);
  const moduleAreaM2 = (OPTIMA_MODULE_MM * OPTIMA_MODULE_MM) / MM2_TO_M2;

  const modulesByColor = OPTIMA_COLOR_ORDER.map((colorId) => {
    const count = colorCounts[colorId];
    const areaM2 = count * moduleAreaM2;
    const price = areaM2 * OPTIMA_COLORS[colorId].pricePerM2;
    return { colorId, count, areaM2, price };
  }).filter((row) => row.count > 0);

  const modulesPrice = modulesByColor.reduce((sum, row) => sum + row.price, 0);
  const kantUnit = OPTIMA_COLORS[config.kantColor].kantPrice;
  const cornerUnit = OPTIMA_COLORS[config.kantColor].cornerPrice;
  const kantPrice = (edges.kant1 + edges.kant2) * kantUnit;
  const cornerPrice = edges.corners * cornerUnit;

  const weightKg =
    moduleCount * OPTIMA_MODULE_WEIGHT_KG +
    (edges.kant1 + edges.kant2) * OPTIMA_KANT_WEIGHT_KG +
    edges.corners * OPTIMA_CORNER_WEIGHT_KG;

  const matchedPreset = matchOptimaPreset(config.cols, config.rows, config.hasKant);
  const kit = findKitPreset(config.cols, config.rows);
  const usingKitPrice = isUniformKitConfig(config) && Boolean(kit);
  const kitUnitPrice = usingKitPrice && kit ? kit.kitPriceByColor[config.baseColor] : undefined;

  const assembledUnit = modulesPrice + kantPrice + cornerPrice;
  const unitTotalPrice = kitUnitPrice ?? assembledUnit;
  const subtotalPrice = unitTotalPrice * carpetCount;
  const discount = resolveOptimaDiscount(subtotalPrice);

  const lines: OptimaBomLine[] = [];

  if (usingKitPrice && kit && kitUnitPrice !== undefined) {
    lines.push({
      id: `kit-${kit.id}`,
      name: `Коврик Optima Pro ${kit.name} (${OPTIMA_COLORS[config.baseColor].ral})`,
      unit: 'комплект',
      qty: carpetCount,
      unitPrice: kitUnitPrice,
      price: kitUnitPrice * carpetCount,
      colorId: config.baseColor,
    });
  } else {
    for (const row of modulesByColor) {
      const color = OPTIMA_COLORS[row.colorId];
      lines.push({
        id: `module-${row.colorId}`,
        name: `Модуль Optima Pro 150×150 (${color.ral})`,
        unit: 'м2',
        qty: row.areaM2 * carpetCount,
        unitPrice: color.pricePerM2,
        price: row.price * carpetCount,
        colorId: row.colorId,
      });
    }
    if (edges.kant1 > 0) {
      const color = OPTIMA_COLORS[config.kantColor];
      lines.push({
        id: 'kant1',
        name: `Кант 1 (петли) Optima Pro 150×75 (${color.ral})`,
        unit: 'шт',
        qty: edges.kant1 * carpetCount,
        unitPrice: color.kantPrice,
        price: edges.kant1 * color.kantPrice * carpetCount,
        colorId: config.kantColor,
      });
      lines.push({
        id: 'kant2',
        name: `Кант 2 (защёлки) Optima Pro 150×75 (${color.ral})`,
        unit: 'шт',
        qty: edges.kant2 * carpetCount,
        unitPrice: color.kantPrice,
        price: edges.kant2 * color.kantPrice * carpetCount,
        colorId: config.kantColor,
      });
      lines.push({
        id: 'corner',
        name: `Угол Optima Pro 75×75 (${color.ral})`,
        unit: 'шт',
        qty: edges.corners * carpetCount,
        unitPrice: color.cornerPrice,
        price: edges.corners * color.cornerPrice * carpetCount,
        colorId: config.kantColor,
      });
    }
  }

  return {
    cols: config.cols,
    rows: config.rows,
    hasKant: config.hasKant,
    fieldWidthMm: sizes.fieldWidthMm,
    fieldLengthMm: sizes.fieldLengthMm,
    overallWidthMm: sizes.widthMm,
    overallLengthMm: sizes.lengthMm,
    moduleCount,
    kant1Count: edges.kant1,
    kant2Count: edges.kant2,
    cornerCount: edges.corners,
    fieldAreaM2: moduleCount * moduleAreaM2,
    weightKg: weightKg * carpetCount,
    carpetCount,
    modulesByColor,
    kantPrice: kantPrice * carpetCount,
    cornerPrice: cornerPrice * carpetCount,
    modulesPrice: modulesPrice * carpetCount,
    unitTotalPrice,
    subtotalPrice: discount.subtotalPrice,
    discountPercent: discount.discountPercent,
    discountAmount: discount.discountAmount,
    totalPrice: discount.totalPrice,
    managerBonusEligible: discount.managerBonusEligible,
    matchedPreset,
    kitUnitPrice,
    usingKitPrice,
    lines,
  };
};
