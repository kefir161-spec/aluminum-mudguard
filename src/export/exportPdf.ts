import { jsPDF } from 'jspdf';
import { describeUnknownError } from './exportErrors';

export const savePdfFromImageDataUrl = (dataUrl: string, fileName: string): void => {
  const isJpeg = dataUrl.startsWith('data:image/jpeg');
  const isPng = dataUrl.startsWith('data:image/png');
  if (!isJpeg && !isPng) {
    throw new Error('Не удалось сформировать изображение для PDF.');
  }

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a3',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  let imgProps: { width: number; height: number };
  try {
    imgProps = pdf.getImageProperties(dataUrl);
  } catch (error) {
    throw new Error(`Не удалось прочитать изображение для PDF: ${describeUnknownError(error)}`, {
      cause: error,
    });
  }

  const ratio = Math.min(pageWidth / imgProps.width, pageHeight / imgProps.height);
  const imgWidth = imgProps.width * ratio;
  const imgHeight = imgProps.height * ratio;
  const offsetX = (pageWidth - imgWidth) / 2;
  const offsetY = (pageHeight - imgHeight) / 2;

  try {
    pdf.addImage(dataUrl, isJpeg ? 'JPEG' : 'PNG', offsetX, offsetY, imgWidth, imgHeight);
    pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
  } catch (error) {
    throw new Error(`Не удалось сохранить PDF: ${describeUnknownError(error)}`, { cause: error });
  }
};

/** @deprecated используйте savePdfFromImageDataUrl */
export const savePdfFromPngDataUrl = savePdfFromImageDataUrl;
