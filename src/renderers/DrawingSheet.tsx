import { getScraperEdgeWarnings } from '../domain/layoutRules';
import { DRAWING_EXPORT_ID } from '../export/drawingExport';
import type { CalculationResult, ProductConfig } from '../domain/types';
import { getLengthPxPerMm } from '../data/profileTextures';
import {
  deriveDesignation,
  deriveProductName,
  ESKD_DOCUMENT_TITLE,
  ESKD_ORG_NAME,
  LINE_THICK_PX,
  LINE_THIN_PX,
  mm,
  SHEET_HEIGHT_PX,
  SHEET_WIDTH_PX,
} from '../domain/eskd';
import { ProfileTextureDefs } from './ProfileTextureDefs';
import { ProfileStripGraphics } from './ProfileStripGraphics';
import { buildLayoutGeometry, cablePositionsAlongLength } from './layoutGeometry';
import { KantFrameGraphics } from './KantFrameGraphics';
import { CableSpacingAnnotation, HorizontalDimension, VerticalDimension } from './DimensionLines';
import { computeSheetLayout } from './drawingLayout';
import { DrawingFrame } from './DrawingFrame';
import { TitleBlock } from './TitleBlock';
import { DrawingSpecTable } from './DrawingSpecTable';
import { ApprovalBlock } from './ApprovalBlock';
import { DrawingSizeInfo } from './DrawingSizeInfo';
import { DrawingComment } from './DrawingComment';
import { LegendLeaderLines } from './LegendLeaderLines';
import { buildLegendAnchors } from './legendAnchors';

type Props = {
  config: ProductConfig;
  calculation: CalculationResult;
  forExport?: boolean;
  hideFitNotes?: boolean;
};

export const DrawingSheet = ({ config, calculation, forExport = false, hideFitNotes = false }: Props) => {
  const width = SHEET_WIDTH_PX;
  const height = SHEET_HEIGHT_PX;
  const cableLayout = calculation.cableLayout;
  const cableCount = cableLayout?.count ?? 0;
  const hasCableAnnotation = Boolean(cableLayout && cableLayout.spacingsMm.length > 0);

  const isPit = config.dimensionSource === 'pit';
  const pitRemainder = Math.round(calculation.remainderMm * 10) / 10;
  const sizeInfoLines =
    (hideFitNotes ? 1 : isPit ? 3 + (pitRemainder !== 0 ? 1 : 0) : 1) +
    (calculation.kantEnabled ? 1 : 0) +
    1;

  const layout = computeSheetLayout({
    hasCableAnnotation,
    hasKantSizeLine: calculation.kantEnabled,
    sizeInfoLines: sizeInfoLines + 1,
  });

  // Полотно максимально заполняет отведённую область (без уменьшения до стандартного масштаба).
  const matLayout = buildLayoutGeometry(config, layout.matW, layout.matH, layout.matX, layout.matY, {
    fit: 'contain',
    align: 'center',
    sizeFactor: 0.98,
  });
  const layoutRects = matLayout.rects;
  const lengthPxPerMm = getLengthPxPerMm(matLayout.matWidthPx, config.totalLengthMm);
  const drawnWidthMm = matLayout.scale > 0 ? matLayout.outerHeightPx / matLayout.scale : 0;
  const legendAnchors = buildLegendAnchors(layoutRects, config.strips);

  const cableLinesX =
    cableLayout && config.totalLengthMm > 0
      ? cablePositionsAlongLength(
          config.totalLengthMm,
          matLayout.matX,
          matLayout.matWidthPx,
          cableLayout.positionsMm,
        )
      : [];

  const layoutComplete = !calculation.isUnderfilled;
  const drawingWarnings = getScraperEdgeWarnings(config.strips, layoutComplete);
  /** Только пустое полотно — не готовый документ. Остаток/расхождение уже в блоке размеров. */
  const isDraft = config.strips.length === 0;
  /** Численный масштаб на листе условный: геометрия подогнана contain, не ГОСТ-печать 1:N. */
  const scaleLabel = 'Усл.';
  const designation = deriveDesignation(config);
  const productName = deriveProductName(config);
  const outerRight = matLayout.outerX + matLayout.outerWidthPx;
  const outerBottom = matLayout.outerY + matLayout.outerHeightPx;
  /** Размер сразу справа от полотна; подписи выносок — правее размерной линии. */
  const widthDimX = outerRight + mm(8);
  const legendLabelX = widthDimX + mm(7);
  const kantIdPrefix = forExport ? 'export-kant' : 'drawing-kant';

  return (
    <div
      className={forExport ? 'drawing-sheet drawing-sheet--export' : 'drawing-sheet'}
      id={forExport ? DRAWING_EXPORT_ID : undefined}
    >
      {!forExport && drawingWarnings.length > 0 && (
        <div className="drawing-sheet-warnings">
          {drawingWarnings.map((warning) => (
            <p key={warning} className="warning">
              {warning}
            </p>
          ))}
        </div>
      )}
      <svg
        width={forExport ? width : '100%'}
        height={forExport ? height : undefined}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="drawing-sheet-svg"
      >
        <ProfileTextureDefs widthScale={matLayout.scale} lengthPxPerMm={lengthPxPerMm} idPrefix="drawing" />

        <DrawingFrame />

        <rect
          x={matLayout.matX}
          y={matLayout.matY}
          width={matLayout.matWidthPx}
          height={matLayout.matHeightPx}
          fill="#fff"
          stroke="#000"
          strokeWidth={LINE_THICK_PX}
        />

        {layoutRects.map((rect, index) => {
          if (rect.kind === 'gap') {
            return (
              <rect
                key={`gap-${index}`}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                fill="#fff"
                stroke="#000"
                strokeWidth={LINE_THIN_PX}
                strokeDasharray="3 2"
              />
            );
          }
          const strip = config.strips.find((item) => item.id === rect.stripId);
          if (!strip) return null;
          return (
            <ProfileStripGraphics
              key={strip.id}
              type={strip.type}
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              widthScale={matLayout.scale}
              lengthPxPerMm={lengthPxPerMm}
              lengthAlong="x"
              stroke="#000"
              strokeWidth={LINE_THIN_PX}
              idPrefix="drawing"
            />
          );
        })}

        {cableLinesX.map((lineX, index) => (
          <line
            key={`cable-axis-${index}`}
            x1={lineX}
            y1={matLayout.matY}
            x2={lineX}
            y2={matLayout.matY + matLayout.matHeightPx}
            stroke="#000"
            strokeWidth={LINE_THIN_PX}
            strokeDasharray="12 3 2 3"
          />
        ))}

        {hasCableAnnotation && cableLayout && (
          <CableSpacingAnnotation
            matX={matLayout.matX}
            matY={matLayout.outerY}
            matW={matLayout.matWidthPx}
            totalLengthMm={config.totalLengthMm}
            edgeOffsetMm={cableLayout.edgeOffsetMm}
            spacingsMm={cableLayout.spacingsMm}
          />
        )}

        {matLayout.kantEnabled && (
          <KantFrameGraphics
            x={matLayout.outerX}
            y={matLayout.outerY}
            width={matLayout.outerWidthPx}
            height={matLayout.outerHeightPx}
            kantPx={matLayout.kantPx}
            idPrefix={kantIdPrefix}
          />
        )}

        <HorizontalDimension
          x1={matLayout.outerX}
          x2={outerRight}
          y={layout.lengthDimY}
          objectY1={outerBottom}
          objectY2={outerBottom}
          label={`${Math.round(hideFitNotes ? config.orderLengthMm : matLayout.overallLengthMm)}`}
        />
        <VerticalDimension
          x={widthDimX}
          y1={matLayout.outerY}
          y2={outerBottom}
          objectX1={outerRight}
          objectX2={outerRight}
          label={`${Math.round(hideFitNotes ? config.orderWidthMm : drawnWidthMm)}`}
        />

        {legendAnchors.length > 0 && (
          <LegendLeaderLines matRight={outerRight} anchors={legendAnchors} labelX={legendLabelX} />
        )}

        <ApprovalBlock
          x={layout.approvalX}
          y={layout.approvalY}
          width={layout.rightColW}
          year={new Date(config.updatedAt).getFullYear()}
        />

        {isDraft && (
          <text
            x={layout.sizeInfoX}
            y={layout.sizeInfoY - mm(4)}
            className="eskd-text"
            style={{ fontSize: 14, fontWeight: 700 }}
            textAnchor="end"
          >
            Черновик — не для согласования
          </text>
        )}

        <DrawingSizeInfo
          x={layout.sizeInfoX}
          y={layout.sizeInfoY}
          width={layout.rightColW}
          config={config}
          calculation={calculation}
          hideFitNotes={hideFitNotes}
        />

        <DrawingSpecTable
          x={layout.specX}
          y={layout.specY}
          calculation={calculation}
          cableCount={cableCount}
          hideFitNotes={hideFitNotes}
        />

        <TitleBlock
          x={layout.titleBlockX}
          y={layout.titleBlockY}
          designation={designation}
          productName={productName}
          documentTitle={ESKD_DOCUMENT_TITLE}
          scaleLabel={scaleLabel}
          developer={config.managerName ?? ''}
          orgName={ESKD_ORG_NAME}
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
