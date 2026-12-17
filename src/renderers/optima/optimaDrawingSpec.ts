import { OPTIMA_COLORS } from '../../domain/optima/constants';
import type { OptimaCalculation, OptimaProConfig } from '../../domain/optima/types';
import type { SheetSpecRow } from '../SheetSpecTable';

/**
 * Комплектация на чертеже Optima — те же строки «наименование / шт», что у алюминия.
 * Габарит, цвет и вес остаются в блоке справа сверху.
 */
export const buildOptimaDrawingSpecRows = (
  config: OptimaProConfig,
  calculation: OptimaCalculation,
): SheetSpecRow[] => {
  const qty = Math.max(1, calculation.carpetCount);
  const rows: SheetSpecRow[] = [];

  for (const row of calculation.modulesByColor) {
    const color = OPTIMA_COLORS[row.colorId];
    rows.push({
      label: `Модуль 150х150 ${color.ral}`,
      count: row.count * qty,
    });
  }

  if (calculation.hasKant) {
    const color = OPTIMA_COLORS[config.kantColor];
    if (calculation.kant1Count > 0) {
      rows.push({
        label: `Кант 1 (петли) ${color.ral}`,
        count: calculation.kant1Count * qty,
      });
    }
    if (calculation.kant2Count > 0) {
      rows.push({
        label: `Кант 2 (защёлки) ${color.ral}`,
        count: calculation.kant2Count * qty,
      });
    }
    if (calculation.cornerCount > 0) {
      rows.push({
        label: `Угол 75х75 ${color.ral}`,
        count: calculation.cornerCount * qty,
      });
    }
  }

  return rows;
};
