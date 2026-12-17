import type { CalculationResult } from '../domain/types';
import { buildDrawingFitLine, buildSpecRows } from './drawingSpecTableData';
import { SheetSpecTable, SPEC_TABLE_WIDTH_MM } from './SheetSpecTable';

export { SPEC_TABLE_WIDTH_MM };

type Props = {
  x: number;
  y: number;
  calculation: CalculationResult;
  cableCount: number;
};

/** Таблица комплектации алюминиевого ковра. */
export const DrawingSpecTable = ({ x, y, calculation, cableCount }: Props) => (
  <SheetSpecTable
    x={x}
    y={y}
    rows={buildSpecRows(calculation, cableCount)}
    fitLine={buildDrawingFitLine(calculation)}
  />
);
