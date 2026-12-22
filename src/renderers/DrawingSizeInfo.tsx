import type { CalculationResult, ProductConfig } from '../domain/types';
import { formatMatSizePair } from '../domain/dimensionLabels';
import { mm } from '../domain/eskd';

type Props = {
  x: number;
  y: number;
  config: ProductConfig;
  calculation: CalculationResult;
  width?: number;
  hideFitNotes?: boolean;
};

const LINE_HEIGHT_MM = 6;
const FONT_SIZE = 14;

/** Размеры заказа / приямка, кант и количество на листе. Порядок осей: ширина×длина. */
export const DrawingSizeInfo = ({ x, y, config, calculation, width, hideFitNotes = false }: Props) => {
  const isPit = config.dimensionSource === 'pit';
  const measure = formatMatSizePair(config.orderLengthMm, config.orderWidthMm);
  const target = formatMatSizePair(config.totalLengthMm, config.totalWidthMm);
  const layout = formatMatSizePair(config.totalLengthMm, calculation.effectiveLayoutWidthMm);
  const withKant =
    calculation.kantEnabled
      ? formatMatSizePair(calculation.kantOverallLengthMm, calculation.kantOverallWidthMm)
      : undefined;
  const maxWidth = width != null ? width - mm(2) : undefined;
  const carpetCount = calculation.carpetCount || 1;
  const remainder = Math.round(calculation.remainderMm * 10) / 10;

  const lines: string[] = hideFitNotes
    ? [`Размер ${measure}`]
    : isPit
      ? [
          `Замер приямка ${measure}`,
          `Целевой габарит ${target}`,
          `По раскладке ${layout}`,
          ...(remainder !== 0 ? [`Расхождение ${remainder > 0 ? '+' : ''}${remainder} мм`] : []),
        ]
      : [`Запрашиваемый размер ковра ${measure}`];

  if (withKant) lines.push(`Размер с кантом ${withKant}`);
  lines.push(`Кол-во: ${carpetCount} шт.`);

  return (
    <g className="sheet-size-info">
      {lines.map((text, index) => (
        <SizeLine
          key={`${index}-${text}`}
          x={x}
          y={y + mm(LINE_HEIGHT_MM * index)}
          text={text}
          maxWidth={maxWidth}
        />
      ))}
    </g>
  );
};

const SizeLine = ({
  x,
  y,
  text,
  maxWidth,
}: {
  x: number;
  y: number;
  text: string;
  maxWidth?: number;
}) => {
  const estimated = text.length * FONT_SIZE * 0.55;
  const needsFit = maxWidth != null && estimated > maxWidth;

  return (
    <text
      x={x}
      y={y}
      className="eskd-text sheet-size-info__line"
      style={{ fontSize: FONT_SIZE }}
      textAnchor={maxWidth != null ? 'end' : 'start'}
      {...(needsFit ? { textLength: maxWidth, lengthAdjust: 'spacingAndGlyphs' as const } : {})}
    >
      {text}
    </text>
  );
};
