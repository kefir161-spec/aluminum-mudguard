import { calculateConfig, formatMoney } from './calculations';
import { moduleDefinitions } from './moduleDefinitions';
import { calculateOptima } from './optima/calculate';
import { OPTIMA_COLORS } from './optima/constants';
import type { AnyProjectConfig, ProductKind } from './types';
import { getProjectKind, isOptimaProConfig } from './types';

export type CompareVariantSlot = 'A' | 'B';

export type VariantSnapshot = {
  slot: CompareVariantSlot;
  id: string;
  name: string;
  kind: ProductKind;
  kindLabel: string;
  sizeLabel: string;
  fillLabel: string;
  detailLines: string[];
  /** Главная цена для сравнения (алюминий — стандарт, Optima — к оплате). */
  price: number;
  priceCaption: string;
  /** Вторая цена, если есть (усиленная). */
  priceSecondary?: number;
  priceSecondaryCaption?: string;
};

const VARIANT_NAME_RE = /\s*[—–-]\s*вариант\s+[AB]\s*$/i;

export const baseProjectName = (projectName: string): string => {
  const trimmed = projectName.trim();
  return trimmed.replace(VARIANT_NAME_RE, '').trim() || 'Проект';
};

export const cloneAsCompareVariant = (
  config: AnyProjectConfig,
  slot: CompareVariantSlot,
): AnyProjectConfig => {
  const now = new Date().toISOString();
  const projectName = `${baseProjectName(config.projectName)} — вариант ${slot}`;

  if (isOptimaProConfig(config)) {
    return {
      ...config,
      id: crypto.randomUUID(),
      projectName,
      compareVariant: slot,
      moduleColors: { ...config.moduleColors },
      createdAt: now,
      updatedAt: now,
    };
  }

  return {
    ...config,
    id: crypto.randomUUID(),
    projectName,
    compareVariant: slot,
    strips: config.strips.map((strip) => ({ ...strip, id: crypto.randomUUID() })),
    layoutPattern: config.layoutPattern ? [...config.layoutPattern] : undefined,
    createdAt: now,
    updatedAt: now,
  };
};

export const findCompareVariant = (
  projects: AnyProjectConfig[],
  kind: ProductKind,
  slot: CompareVariantSlot,
): AnyProjectConfig | undefined =>
  projects.find((project) => getProjectKind(project) === kind && project.compareVariant === slot);

export const buildVariantSnapshot = (config: AnyProjectConfig): VariantSnapshot => {
  const slot = config.compareVariant === 'B' ? 'B' : 'A';
  const kind = getProjectKind(config);

  if (isOptimaProConfig(config)) {
    const calc = calculateOptima(config);
    const colorLines =
      calc.modulesByColor.length > 0
        ? calc.modulesByColor.map(
            (row) => `${OPTIMA_COLORS[row.colorId].ral}: ${row.count} шт`,
          )
        : [`${calc.moduleCount} модулей`];
    return {
      slot,
      id: config.id,
      name: config.projectName,
      kind,
      kindLabel: 'Optima Pro',
      sizeLabel: `${calc.overallWidthMm} × ${calc.overallLengthMm} мм`,
      fillLabel: config.hasKant ? 'С кантом и углами' : 'Без канта',
      detailLines: [
        ...colorLines,
        calc.carpetCount > 1 ? `Ковров: ${calc.carpetCount}` : '',
        calc.discountPercent > 0 ? `Скидка ${calc.discountPercent}%` : '',
      ].filter(Boolean),
      price: calc.totalPrice,
      priceCaption: 'К оплате',
    };
  }

  const calc = calculateConfig(config);
  const counts = new Map<string, number>();
  config.strips.forEach((strip) => {
    const label = moduleDefinitions[strip.type].shortName;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  });
  const detailLines =
    config.strips.length === 0
      ? ['Полотно пустое']
      : [...counts.entries()].map(([name, count]) => `${name}: ${count} шт`);

  const pattern =
    config.strips.length === 0
      ? 'Нет планок'
      : config.strips.map((strip) => moduleDefinitions[strip.type].shortName).join(' → ');

  return {
    slot,
    id: config.id,
    name: config.projectName,
    kind,
    kindLabel: 'Алюминий',
    sizeLabel: `${config.orderWidthMm} × ${config.orderLengthMm} мм`,
    fillLabel: pattern,
    detailLines: [
      ...detailLines,
      calc.carpetCount > 1 ? `Ковров: ${calc.carpetCount}` : '',
      calc.kantEnabled ? 'С наружным кантом' : '',
    ].filter(Boolean),
    price: calc.totalPrice.standard,
    priceCaption: 'Стандарт',
    priceSecondary: calc.totalPrice.reinforced,
    priceSecondaryCaption: 'Усиленная',
  };
};

export const formatPriceRub = (value: number): string => `${formatMoney(value)} ₽`;

export const formatPriceDelta = (left: number, right: number): string => {
  const delta = Math.round(right) - Math.round(left);
  if (delta === 0) return 'одинаково';
  const sign = delta > 0 ? 'B дороже на' : 'B дешевле на';
  return `${sign} ${formatMoney(Math.abs(delta))} ₽`;
};
