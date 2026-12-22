import { clampCarpetCount } from '../carpetCount';
import { DEFAULT_PROJECT_NAME } from '../constants';
import { clampDrawingComment } from '../drawingComment';
import { OPTIMA_DEFAULT_COLOR } from './constants';
import { clampOptimaModules } from './geometry';
import { isOptimaModuleLayout } from './moduleLayout';
import { pruneModuleColors } from './paint';
import type { OptimaProConfig } from './types';

export const createOptimaProConfig = (projectName = DEFAULT_PROJECT_NAME.optimaPro): OptimaProConfig => {
  const now = new Date().toISOString();
  return {
    kind: 'optimaPro',
    id: crypto.randomUUID(),
    projectName,
    clientName: '',
    managerName: '',
    drawingComment: '',
    cols: 5,
    rows: 3,
    hasKant: true,
    baseColor: OPTIMA_DEFAULT_COLOR,
    brushColor: OPTIMA_DEFAULT_COLOR,
    moduleColors: {},
    kantColor: OPTIMA_DEFAULT_COLOR,
    moduleLayout: 'standard',
    carpetCount: 1,
    createdAt: now,
    updatedAt: now,
  };
};

export const normalizeOptimaConfig = (config: OptimaProConfig): OptimaProConfig => {
  const cols = clampOptimaModules(config.cols);
  const rows = clampOptimaModules(config.rows);
  const baseColor = config.baseColor ?? OPTIMA_DEFAULT_COLOR;
  return {
    ...config,
    kind: 'optimaPro',
    projectName: config.projectName || DEFAULT_PROJECT_NAME.optimaPro,
    clientName: config.clientName ?? '',
    managerName: config.managerName ?? '',
    drawingComment: clampDrawingComment(config.drawingComment ?? ''),
    cols,
    rows,
    hasKant: Boolean(config.hasKant),
    baseColor,
    brushColor: config.brushColor ?? baseColor,
    moduleColors: pruneModuleColors(config.moduleColors ?? {}, cols, rows, baseColor),
    kantColor: config.kantColor ?? baseColor,
    moduleLayout: isOptimaModuleLayout(config.moduleLayout) ? config.moduleLayout : 'standard',
    carpetCount: clampCarpetCount(config.carpetCount ?? 1),
    compareVariant: config.compareVariant === 'A' || config.compareVariant === 'B' ? config.compareVariant : undefined,
  };
};
