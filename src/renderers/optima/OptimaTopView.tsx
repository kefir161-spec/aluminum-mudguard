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
  onPaintKant?: () => void;
  interactive?: boolean;
  /** Без корневого <svg> — для вложения в чертёж без foreignObject. */
  embedded?: boolean;
};

const KantHit = ({
  x,
  y,
  w,
  h,
  enabled,
  onPaint,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  enabled: boolean;
  onPaint: () => void;
}) => {
  if (!enabled) return null;
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill="transparent"
      className="optima-top-view__kant-hit"
      onClick={onPaint}
      onPointerDown={(event) => {
        if (event.buttons === 1) onPaint();
      }}
      onPointerEnter={(event) => {
        if (event.buttons === 1) onPaint();
      }}
    >
      <title>Кант</title>
    </rect>
  );
};

/**
 * Текстура заполняет прямоугольник (x,y,w,h) после поворота вокруг центра.
 * Кант: длинная сторона горизонтально, внешний скос снизу.
 * Угол: исходная ориентация NW, остальные позиции получаются поворотом.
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
  onPaintKant,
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
  const kantPaintable = Boolean(interactive && onPaintKant && config.hasKant);

  const paint = (col: number, row: number) => {
    if (!interactive || !onPaintCell) return;
    onPaintCell(col, row);
  };

  const paintKant = () => {
    if (!kantPaintable || !onPaintKant) return;
    onPaintKant();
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
              h={pad}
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
              y={fieldY + fieldH}
              w={OPTIMA_MODULE_MM}
              h={pad}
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
              w={pad}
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
              x={fieldX + fieldW}
              y={fieldY + row * OPTIMA_MODULE_MM}
              w={pad}
              h={OPTIMA_MODULE_MM}
              rotate={270}
              filter={kantFilter}
            />
          ))}

          {/* Проверенная версия угла v3: одна деталь поворачивается по часовой стрелке. */}
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={0}
            y={0}
            w={pad}
            h={pad}
            rotate={0}
            filter={kantFilter}
          />
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={fieldX + fieldW}
            y={0}
            w={pad}
            h={pad}
            rotate={90}
            filter={kantFilter}
          />
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={fieldX + fieldW}
            y={fieldY + fieldH}
            w={pad}
            h={pad}
            rotate={180}
            filter={kantFilter}
          />
          <PlacedTexture
            href={OPTIMA_CORNER_SRC}
            x={0}
            y={fieldY + fieldH}
            w={pad}
            h={pad}
            rotate={270}
            filter={kantFilter}
          />

          {Array.from({ length: config.cols }, (_, col) => (
            <KantHit
              key={`hit-kt-${col}`}
              x={fieldX + col * OPTIMA_MODULE_MM}
              y={0}
              w={OPTIMA_MODULE_MM}
              h={pad}
              enabled={kantPaintable}
              onPaint={paintKant}
            />
          ))}
          {Array.from({ length: config.cols }, (_, col) => (
            <KantHit
              key={`hit-kb-${col}`}
              x={fieldX + col * OPTIMA_MODULE_MM}
              y={fieldY + fieldH}
              w={OPTIMA_MODULE_MM}
              h={pad}
              enabled={kantPaintable}
              onPaint={paintKant}
            />
          ))}
          {Array.from({ length: config.rows }, (_, row) => (
            <KantHit
              key={`hit-kl-${row}`}
              x={0}
              y={fieldY + row * OPTIMA_MODULE_MM}
              w={pad}
              h={OPTIMA_MODULE_MM}
              enabled={kantPaintable}
              onPaint={paintKant}
            />
          ))}
          {Array.from({ length: config.rows }, (_, row) => (
            <KantHit
              key={`hit-kr-${row}`}
              x={fieldX + fieldW}
              y={fieldY + row * OPTIMA_MODULE_MM}
              w={pad}
              h={OPTIMA_MODULE_MM}
              enabled={kantPaintable}
              onPaint={paintKant}
            />
          ))}
          <KantHit x={0} y={0} w={pad} h={pad} enabled={kantPaintable} onPaint={paintKant} />
          <KantHit
            x={fieldX + fieldW}
            y={0}
            w={pad}
            h={pad}
            enabled={kantPaintable}
            onPaint={paintKant}
          />
          <KantHit
            x={fieldX + fieldW}
            y={fieldY + fieldH}
            w={pad}
            h={pad}
            enabled={kantPaintable}
            onPaint={paintKant}
          />
          <KantHit
            x={0}
            y={fieldY + fieldH}
            w={pad}
            h={pad}
            enabled={kantPaintable}
            onPaint={paintKant}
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
      preserveAspectRatio="xMidYMin meet"
      role="img"
      aria-label={`Optima Pro ${calc.overallWidthMm}×${calc.overallLengthMm} мм`}
    >
      {content}
    </svg>
  );
};
