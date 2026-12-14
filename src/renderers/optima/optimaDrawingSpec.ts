import { OPTIMA_COLORS, OPTIMA_THICKNESS_MM } from '../../domain/optima/constants';
import type { OptimaBomLine, OptimaCalculation, OptimaPresetId, OptimaProConfig } from '../../domain/optima/types';

export type OptimaDrawingSpecLine = {
  text: string;
  strong?: boolean;
};

const PRESET_LABELS: Record<Exclude<OptimaPresetId, 'custom'>, string> = {
  mini: 'Mini',
  standard: 'Standard',
  max: 'Max',
};

const formatKitNoun = (count: number): string => {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'комплектов';
  if (mod10 === 1) return 'комплект';
  if (mod10 >= 2 && mod10 <= 4) return 'комплекта';
  return 'комплектов';
};

const formatBomName = (name: string): string =>
  name
    .replace(/\s+Optima Pro\b/g, '')
    .replace(/(\d+)×(\d+)/g, '$1 х $2 мм')
    .replace(/\((RAL \d{4})\)/g, '$1');

const formatBomQuantity = (line: OptimaBomLine): string => {
  if (line.unit === 'м2') return `${line.qty.toFixed(2)} м²`;
  if (line.unit === 'шт') return `${Math.round(line.qty)} шт.`;
  const count = Math.round(line.qty);
  return `${count} ${formatKitNoun(count)}`;
};

/** Короткие, однозначные строки для правой колонки экспортного чертежа. */
export const buildOptimaDrawingSpecLines = (
  config: OptimaProConfig,
  calculation: OptimaCalculation,
): OptimaDrawingSpecLine[] => {
  if (calculation.usingKitPrice && calculation.matchedPreset !== 'custom') {
    const color = OPTIMA_COLORS[config.baseColor];
    const count = calculation.carpetCount;
    return [
      { text: `Коврик Optima Pro ${PRESET_LABELS[calculation.matchedPreset]}`, strong: true },
      {
        text: `Габарит: ${calculation.overallWidthMm} х ${calculation.overallLengthMm} х ${OPTIMA_THICKNESS_MM} мм`,
      },
      { text: `Цвет: ${color.name}, ${color.ral}` },
      { text: `Количество: ${count} ${formatKitNoun(count)}` },
    ];
  }

  return calculation.lines.flatMap((line) => [
    { text: formatBomName(line.name), strong: true },
    { text: `Количество: ${formatBomQuantity(line)}` },
  ]);
};
