import type { OptimaCellKey, OptimaColorId, OptimaProConfig } from './types';

export const optimaCellKey = (col: number, row: number): OptimaCellKey => `${col}:${row}`;

export const parseOptimaCellKey = (key: OptimaCellKey): { col: number; row: number } | null => {
  const [c, r] = key.split(':');
  const col = Number(c);
  const row = Number(r);
  if (!Number.isInteger(col) || !Number.isInteger(row)) return null;
  return { col, row };
};

export const resolveModuleColor = (
  config: Pick<OptimaProConfig, 'baseColor' | 'moduleColors'>,
  col: number,
  row: number,
): OptimaColorId => config.moduleColors[optimaCellKey(col, row)] ?? config.baseColor;

export const pruneModuleColors = (
  moduleColors: Record<OptimaCellKey, OptimaColorId>,
  cols: number,
  rows: number,
  baseColor: OptimaColorId,
): Record<OptimaCellKey, OptimaColorId> => {
  const next: Record<OptimaCellKey, OptimaColorId> = {};
  for (const [key, color] of Object.entries(moduleColors)) {
    const parsed = parseOptimaCellKey(key);
    if (!parsed) continue;
    if (parsed.col < 0 || parsed.row < 0 || parsed.col >= cols || parsed.row >= rows) continue;
    if (color === baseColor) continue;
    next[key] = color;
  }
  return next;
};

export const countModulesByColor = (
  config: Pick<OptimaProConfig, 'cols' | 'rows' | 'baseColor' | 'moduleColors'>,
): Record<OptimaColorId, number> => {
  const counts: Record<OptimaColorId, number> = {
    ral9005: 0,
    ral7037: 0,
    ral8025: 0,
  };
  for (let row = 0; row < config.rows; row += 1) {
    for (let col = 0; col < config.cols; col += 1) {
      counts[resolveModuleColor(config, col, row)] += 1;
    }
  }
  return counts;
};
