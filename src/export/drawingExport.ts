import { syncFitLineBadges } from '../renderers/fitLineBadge';
import { SHEET_HEIGHT_PX, SHEET_WIDTH_PX } from '../domain/eskd';
import {
  captureDrawingSheetJpegDataUrl,
  captureDrawingSheetPngBlob,
} from './captureDrawingSheet';
import { savePdfFromImageDataUrl } from './exportPdf';
import { savePngFromBlob } from './exportPng';

export const DRAWING_EXPORT_WIDTH = SHEET_WIDTH_PX;
export const DRAWING_EXPORT_HEIGHT = SHEET_HEIGHT_PX;
export const DRAWING_EXPORT_ID = 'drawing-sheet-export';

const sanitizeFileName = (name: string): string =>
  name.replace(/[<>:"/\\|?*]/g, '_').trim() || 'drawing';

const waitForPaint = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });

export const getDrawingExportNode = (): HTMLElement => {
  const node = document.getElementById(DRAWING_EXPORT_ID);
  if (!node) {
    throw new Error('Не удалось подготовить чертеж для экспорта.');
  }
  return node;
};

const exportFromNode = async (
  node: HTMLElement,
  fileName: string,
  format: 'pdf' | 'png',
): Promise<void> => {
  await document.fonts.ready;
  await waitForPaint();
  syncFitLineBadges(node);
  await waitForPaint();

  if (format === 'pdf') {
    // JPEG + умеренный pixelRatio — письмо/мессенджер без 13 МБ растра.
    const dataUrl = await captureDrawingSheetJpegDataUrl(node, {
      width: DRAWING_EXPORT_WIDTH,
      height: DRAWING_EXPORT_HEIGHT,
      pixelRatio: 1.5,
    });
    savePdfFromImageDataUrl(dataUrl, fileName);
  } else {
    const blob = await captureDrawingSheetPngBlob(node, {
      width: DRAWING_EXPORT_WIDTH,
      height: DRAWING_EXPORT_HEIGHT,
      pixelRatio: 2,
    });
    savePngFromBlob(blob, fileName);
  }
};

export const exportDrawingPng = async (projectName: string): Promise<void> => {
  const node = getDrawingExportNode();
  await exportFromNode(node, `${sanitizeFileName(projectName)}.png`, 'png');
};

export const exportDrawingPdf = async (projectName: string): Promise<void> => {
  const node = getDrawingExportNode();
  await exportFromNode(node, `${sanitizeFileName(projectName)}.pdf`, 'pdf');
};
