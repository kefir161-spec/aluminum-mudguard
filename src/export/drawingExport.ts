import { SHEET_HEIGHT_PX, SHEET_WIDTH_PX } from '../domain/eskd';
import { syncFitLineBadges } from '../renderers/fitLineBadge';
import { captureDrawingSheetJpegDataUrl, captureDrawingSheetPngBlob } from './captureDrawingSheet';
import { savePdfFromImageDataUrl } from './exportPdf';
import { savePngFromBlob } from './exportPng';

export type DrawingFormat = 'pdf' | 'png';

/** id скрытого листа, который рендерится в натуральном размере специально для экспорта. */
export const DRAWING_EXPORT_ID = 'drawing-sheet-export';

const SHEET_SIZE = { width: SHEET_WIDTH_PX, height: SHEET_HEIGHT_PX };

const toFileName = (projectName: string): string =>
  projectName.replace(/[<>:"/\\|?*]/g, '_').trim() || 'drawing';

const waitForPaint = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });

export const exportDrawing = async (projectName: string, format: DrawingFormat): Promise<void> => {
  const sheet = document.getElementById(DRAWING_EXPORT_ID);
  if (!sheet) throw new Error('Не удалось подготовить чертеж для экспорта.');

  await document.fonts.ready;
  await waitForPaint();
  syncFitLineBadges(sheet);
  await waitForPaint();

  const fileName = `${toFileName(projectName)}.${format}`;
  if (format === 'pdf') {
    // JPEG и умеренный pixelRatio: файл должен проходить в письмо и мессенджер.
    savePdfFromImageDataUrl(await captureDrawingSheetJpegDataUrl(sheet, { ...SHEET_SIZE, pixelRatio: 1.5 }), fileName);
  } else {
    savePngFromBlob(await captureDrawingSheetPngBlob(sheet, { ...SHEET_SIZE, pixelRatio: 2 }), fileName);
  }
};
