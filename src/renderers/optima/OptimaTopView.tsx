import {
  OPTIMA_CORNER_SRC,
  OPTIMA_KANT_SRC,
  OPTIMA_MODULE_SRC,
} from '../../domain/optima/assets';
import { OPTIMA_COLORS, OPTIMA_KANT_WIDTH_MM, OPTIMA_MODULE_MM } from '../../domain/optima/constants';
import { optimaColorFilter } from '../../domain/optima/colorFilter';
import { moduleTextureRotationDeg } from '../../domain/optima/moduleLayout';
import { resolveModuleColor } from '../../domain/optima/paint';
import type { OptimaProConfig } from '../../domain/optima/types';
import { calculateOptima } from '../../domain/optima/calculate';

type Props = {
  config: OptimaProConfig;
  onPaintCell?: (col: number, row: number) => void;
  interactive?: boolean;
  /** Без корневого <svg> — для вложения в чертёж без foreignObject. */
  embedded?: boolean;
};

/**
 * Текстура заполняет прямоугольник (x,y,w,h) после поворота вокруг центра.
 * Кант: длинная сторона горизонтально, внешний скос снизу.
 * Угол: дуга в левом-верхнем углу кадра (ориентация NW).
 */
const PlacedTexture = ({
  href,
  x,
  y,
  w,
  h,
  rotate = 0,
  filter,
}: {
  href: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  filter?: string;
}) => {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const normalized = ((rotate % 360) + 360) % 360;
  const swap = normalized === 90 || normalized === 270;
  const iw = swap ? h : w;
  const ih = swap ? w : h;

  return (
    <image
      href={href}
      x={cx - iw / 2}
      y={cy - ih / 2}
      width={iw}
      height={ih}
      preserveAspectRatio="none"
      transform={normalized === 0 ? undefined : `rotate(${normalized} ${cx} ${cy})`}
      style={filter && filter !== 'none' ? { filter } : undefined}
    />
  );
};

export const OptimaTopView = ({
  config,
  onPaintCell,
  interactive = true,
  embedded = false,
}: Props) => {
  const calc = calculateOptima(config);
  const pad = config.hasKant ? OPTIMA_KANT_WIDTH_MM : 0;
  const viewW = calc.overallWidthMm;
  const viewH = calc.overallLengthMm;
  const fieldX = pad;
  const fieldY = pad;
  const fieldW = config.cols * OPTIMA_MODULE_MM;
  const fieldH = config.rows * OPTIMA_MODULE_MM;
  const kantFilter = optimaColorFilter(config.kantColor);
  /** Перекрытие деталей канта, мм — убирает белые щели на антиалиасинге. */
  const seam = 1;

  const paint = (col: number, row: number) => {
    if (!interactive || !onPaintCell) return;
    onPaintCell(col, row);
  };

  const content = (
    <>
      {Array.from({ length: config.rows }, (_, row) =>
        Array.from({ length: config.cols }, (_, col) => {
          const colorId = resolveModuleColor(config, col, row);
          const x = fieldX + col * OPTIMA_MODULE_MM;
          const y = fieldY + row * OPTIMA_MODULE_MM;
          const rotate = moduleTextureRotationDeg(col, row, config.moduleLayout);
          return (
            <g key={`${col}:${row}`}>
              <PlacedTexture
                href={OPTIMA_MODULE_SRC}
                x={x}
                y={y}
                w={OPTIMA_MODULE_MM}
                h={OPTIMA_MODULE_MM}
                rotate={rotate}
                filter={optimaColorFilter(colorId)}
              />
              <rect
                x={x}
                y={y}
                width={OPTIMA_MODULE_MM}
                height={OPTIMA_MODULE_MM}
                fill="transparent"
                stroke="#101820"
                strokeOpacity={0.34}
                strokeWidth={0.8}
                className={interactive ? 'optima-top-view__cell' : undefined}
                onClick={() => paint(col, row)}
                onPointerDown={(event) => {
                  if (!interactive) return;
                  if (event.buttons === 1) paint(col, row);
                }}
                onPointerEnter={(event) => {
                  if (!interactive) return;
                  if (event.buttons === 1) paint(col, row);
                }}
              >
                <title>{`${OPTIMA_COLORS[colorId].ral} · ${col + 1}×${row + 1}`}</title>
              </rect>
            </g>
          );
        }),
      )}

      {config.hasKant && (
        <g className="optima-top-view__kant">
          {/* Верх: скос наружу вверх */}
          {Array.from({ length: config.cols }, (_, col) => (
            <PlacedTexture
              key={`kt-${col}`}
              href={OPTIMA_KANT_SRC}
              x={fieldX + col * OPTIMA_MODULE_MM}
              y={0}
              w={OPTIMA_MODULE_MM}
              h={pad + seam}
              rotate={180}
              filter={kantFilter}
            />
          ))}
          {/* Низ */}
          {Array.from({ length: config.cols }, (_, col) => (
            <PlacedTexture
              key={`kb-${col}`}
              href={OPTIMA_KANT_SRC}
              x={fieldX + col * OPTIMA_MODULE_MM}
              y={fieldY + fieldH - seam}
              w={OPTIMA_MODULE_MM}
              h={pad + seam}
              rotate={0}
              filter={kantFilter}
            />
          ))}
          {/* Лево */}
          {Array.from({ length: config.rows }, (_, row) => (
            <PlacedTexture
              key={`kl-${row}`}
              href={OPTIMA_KANT_SRC}
              x={0}
              y={fieldY + row * OPTIMA_MODULE_MM}
              w={pad + seam}
              h={OPTIMA_MODULE_MM}
              rotate={90}
              filter={kantFilter}
            />
          ))}
          {/* Право */}
          {Array.from({ length: config.rows }, (_, row) => (
            <PlacedTexture
              key={`kr-${row}`}
              href={OPTIMA_KANT_SRC}
              x={fieldX + fieldW - seam}
              y={fieldY + row * OPTIMA_MODULE_MM}
              w={pad + seam}
              h={OPTIMA_MODULE_MM}
              rotate={270}
              filter={kantFilter}
            />
          ))}

          {/* Углы: текстура NW (дуга снаружи слева-сверху), дальше поворот по часовой */}
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={0}
            y={0}
            w={pad + seam}
            h={pad + seam}
            rotate={0}
            filter={kantFilter}
          />
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={fieldX + fieldW - seam}
            y={0}
            w={pad + seam}
            h={pad + seam}
            rotate={90}
            filter={kantFilter}
          />
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={fieldX + fieldW - seam}
            y={fieldY + fieldH - seam}
            w={pad + seam}
            h={pad + seam}
            rotate={180}
            filter={kantFilter}
          />
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={0}
            y={fieldY + fieldH - seam}
            w={pad + seam}
            h={pad + seam}
            rotate={270}
            filter={kantFilter}
          />
        </g>
      )}
    </>
  );

  if (embedded) {
    return <g className="optima-top-view">{content}</g>;
  }

  return (
    <svg
      className="optima-top-view"
      width="100%"
      height="100%"
      viewBox={`0 0 ${viewW} ${viewH}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`Optima Pro ${calc.overallWidthMm}×${calc.overallLengthMm} мм`}
    >
      {content}
    </svg>
  );
};
