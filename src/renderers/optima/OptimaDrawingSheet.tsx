import { OPTIMA_COLORS, OPTIMA_THICKNESS_MM } from '../../domain/optima/constants';
import type { OptimaCalculation, OptimaProConfig } from '../../domain/optima/types';
import {
  ESKD_DOCUMENT_TITLE,
  formatScaleLabel,
  LINE_THICK_PX,
  mm,
  SHEET_HEIGHT_PX,
  SHEET_PX_PER_MM,
  SHEET_WIDTH_PX,
  snapStandardScale,
} from '../../domain/eskd';
import { DRAWING_EXPORT_ID } from '../../export/drawingExport';
import { ApprovalBlock } from '../ApprovalBlock';
import { DrawingComment } from '../DrawingComment';
import { DrawingFrame } from '../DrawingFrame';
import { computeSheetLayout } from '../drawingLayout';
import { HorizontalDimension, VerticalDimension } from '../DimensionLines';
import { TitleBlock } from '../TitleBlock';
import { buildOptimaDrawingSpecLines } from './optimaDrawingSpec';
import { OptimaTopView } from './OptimaTopView';

type Props = {
  config: OptimaProConfig;
  calculation: OptimaCalculation;
  forExport?: boolean;
};

const OPTIMA_ORG = 'ПластФактор';

const estimateTextWidth = (text: string, fontSize: number): number => text.length * fontSize * 0.55;

const OptimaSpecText = ({
  text,
  y,
  maxWidth,
  strong = false,
}: {
  text: string;
  y: number;
  maxWidth: number;
  strong?: boolean;
}) => {
  const fontSize = 10;
  const needsFit = estimateTextWidth(text, fontSize) > maxWidth;
  return (
    <text
      y={y}
      className="eskd-text"
      fontSize={fontSize}
      fontWeight={strong ? 600 : 400}
      fill="#111"
      {...(needsFit ? { textLength: maxWidth, lengthAdjust: 'spacingAndGlyphs' as const } : {})}
    >
      {text}
    </text>
  );
};

export const OptimaDrawingSheet = ({ config, calculation, forExport = false }: Props) => {
  const layout = computeSheetLayout({ hasCableAnnotation: false, hasKantSizeLine: calculation.hasKant });
  const pad = 8;
  const availW = layout.matW - pad * 2;
  const availH = layout.matH - pad * 2;
  const scale = Math.min(availW / calculation.overallWidthMm, availH / calculation.overallLengthMm);
  const drawW = calculation.overallWidthMm * scale;
  const drawH = calculation.overallLengthMm * scale;
  const matX = layout.matX + (layout.matW - drawW) / 2;
  const matY = layout.matY + (layout.matH - drawH) / 2;

  const naturalRatio = scale / SHEET_PX_PER_MM;
  const scaleLabel = formatScaleLabel(snapStandardScale(naturalRatio));
  const designation = `ОП-${calculation.overallWidthMm}x${calculation.overallLengthMm}`;
  // В шрифте ГОСТ нет знака умножения ×, поэтому в основной надписи используем кириллическую «х».
  const productName = `Optima Pro ${calculation.cols}х${calculation.rows}${calculation.hasKant ? ' с кантом' : ''}`;
  const developer = config.managerName?.trim() || '—';
  const drawingSpecLines = buildOptimaDrawingSpecLines(config, calculation);

  return (
    <div
      className={forExport ? 'drawing-sheet drawing-sheet--export' : 'drawing-sheet'}
      id={forExport ? DRAWING_EXPORT_ID : undefined}
    >
      <svg width={SHEET_WIDTH_PX} height={SHEET_HEIGHT_PX} viewBox={`0 0 ${SHEET_WIDTH_PX} ${SHEET_HEIGHT_PX}`}>
        <rect width={SHEET_WIDTH_PX} height={SHEET_HEIGHT_PX} fill="#fff" />
        <DrawingFrame />

        {/* Вложенный SVG вместо foreignObject — иначе экспорт canvas помечается tainted. */}
        <svg
          x={matX}
          y={matY}
          width={drawW}
          height={drawH}
          viewBox={`0 0 ${calculation.overallWidthMm} ${calculation.overallLengthMm}`}
          overflow="visible"
        >
          <OptimaTopView config={config} interactive={false} embedded />
        </svg>

        <rect
          x={matX}
          y={matY}
          width={drawW}
          height={drawH}
          fill="none"
          stroke="#000"
          strokeWidth={LINE_THICK_PX}
        />

        <HorizontalDimension
          x1={matX}
          x2={matX + drawW}
          y={matY + drawH + mm(8)}
          objectY1={matY + drawH}
          objectY2={matY + drawH}
          label={`${calculation.overallWidthMm}`}
        />
        <VerticalDimension
          y1={matY}
          y2={matY + drawH}
          x={matX + drawW + mm(8)}
          objectX1={matX + drawW}
          objectX2={matX + drawW}
          label={`${calculation.overallLengthMm}`}
        />

        <ApprovalBlock x={layout.approvalX} y={layout.approvalY} />

        {/* Кириллическая «х» — в шрифтах ГОСТ нет знака × */}
        <text
          x={layout.sizeInfoX}
          y={layout.sizeInfoY}
          textAnchor="end"
          className="eskd-text"
          fontSize={14}
          fill="#000"
        >
          {`Габарит ${calculation.overallWidthMm}х${calculation.overallLengthMm}х${OPTIMA_THICKNESS_MM} мм`}
        </text>
        <text
          x={layout.sizeInfoX}
          y={layout.sizeInfoY + mm(6)}
          textAnchor="end"
          className="eskd-text"
          fontSize={14}
          fill="#000"
        >
          {OPTIMA_COLORS[config.baseColor].ral}
          {calculation.hasKant ? `, кант ${OPTIMA_COLORS[config.kantColor].ral}` : ', без канта'}
        </text>
        <text
          x={layout.sizeInfoX}
          y={layout.sizeInfoY + mm(12)}
          textAnchor="end"
          className="eskd-text"
          fontSize={14}
          fill="#000"
        >
          {`Вес ${calculation.weightKg.toFixed(2)} кг`}
          {calculation.carpetCount > 1 ? `, ${calculation.carpetCount} шт` : ''}
        </text>

        {/* Комплектация без неподдерживаемого знаком × и без потери RAL при обрезке. */}
        <g transform={`translate(${layout.specX}, ${layout.specY})`}>
          <text className="eskd-text" fontSize={12} fontWeight={600} fill="#000">
            Комплектация
          </text>
          {drawingSpecLines.slice(0, 10).map((line, index) => (
            <OptimaSpecText
              key={`${index}-${line.text}`}
              y={mm(5) + index * mm(4.2)}
              text={line.text}
              maxWidth={layout.rightColW}
              strong={line.strong}
            />
          ))}
        </g>

        <TitleBlock
          x={layout.titleBlockX}
          y={layout.titleBlockY}
          designation={designation}
          productName={productName}
          documentTitle={ESKD_DOCUMENT_TITLE}
          scaleLabel={scaleLabel}
          developer={developer}
          orgName={OPTIMA_ORG}
        />

        <DrawingComment
          text={config.drawingComment ?? ''}
          slot={{
            x: layout.commentX,
            width: layout.commentMaxW,
            bottom: layout.commentBottom,
            maxHeight: layout.commentMaxH,
          }}
        />
      </svg>
    </div>
  );
};
