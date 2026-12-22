import type { CalculationResult } from '../domain/types';
import { buildDrawingFitLine, buildSpecRows } from './drawingSpecTableData';
import { SheetSpecTable } from './SheetSpecTable';

type Props = {
  x: number;
  y: number;
  calculation: CalculationResult;
  cableCount: number;
  hideFitNotes?: boolean;
};

/** Таблица комплектации алюминиевого ковра. */
export const DrawingSpecTable = ({ x, y, calculation, cableCount, hideFitNotes = false }: Props) => (
  <SheetSpecTable
    x={x}
    y={y}
    rows={buildSpecRows(calculation, cableCount)}
    fitLine={buildDrawingFitLine(calculation, hideFitNotes)}
  />
);
