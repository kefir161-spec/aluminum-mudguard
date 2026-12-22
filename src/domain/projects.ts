import { createAluminumConfig, normalizeAluminumConfig } from './aluminumConfig';
import { calculateConfig } from './calculations';
import { DEFAULT_PROJECT_NAME } from './constants';
import { calculateOptima } from './optima/calculate';
import { createOptimaProConfig, normalizeOptimaConfig } from './optima/createConfig';
import type { OptimaCalculation, OptimaProConfig } from './optima/types';
import type { AnyProjectConfig, CalculationResult, ProductConfig, ProductKind } from './types';
import { isOptimaProConfig } from './types';

/** Операции, одинаковые для обоих изделий: алюминиевого ковра и Optima Pro. */

/** Проект вместе с расчётом: `kind` связывает тип конфигурации и тип результата. */
export type CalculatedProject =
  | { kind: 'aluminum'; config: ProductConfig; calculation: CalculationResult }
  | { kind: 'optimaPro'; config: OptimaProConfig; calculation: OptimaCalculation };

export const createProject = (kind: ProductKind, projectName?: string): AnyProjectConfig => {
  const name = projectName?.trim() || DEFAULT_PROJECT_NAME[kind];
  return kind === 'optimaPro' ? createOptimaProConfig(name) : createAluminumConfig(name);
};

export const normalizeProject = (config: AnyProjectConfig): AnyProjectConfig =>
  isOptimaProConfig(config) ? normalizeOptimaConfig(config) : normalizeAluminumConfig(config);

export const calculateProject = (config: AnyProjectConfig): CalculatedProject =>
  isOptimaProConfig(config)
    ? { kind: 'optimaPro', config, calculation: calculateOptima(config) }
    : { kind: 'aluminum', config, calculation: calculateConfig(config) };

/** Отмечает время последнего изменения проекта. */
export const touchProject = <Config extends AnyProjectConfig>(config: Config): Config => ({
  ...config,
  updatedAt: new Date().toISOString(),
});

export const isDefaultProjectName = (projectName: string): boolean =>
  Object.values(DEFAULT_PROJECT_NAME).includes(projectName.trim());
