import { describeUnknownError } from './exportErrors';
import { inlineSvgImagesForExport } from './profileImageCache';
import type { ExportImageOptions } from './exportPng';

const DRAWING_SHEET_STYLES = `
  svg, text { fill: #000; }
  .eskd-text, .eskd-title-text, .dim-label, .sheet-comment__title, .sheet-comment__text {
    font-family: 'GOST type B', 'GOST Common', 'ISOCPEUR', 'PT Sans Narrow', 'Arial Narrow', sans-serif;
    font-style: italic;
    fill: #000;
  }
  .dim-label { font-size: 18px; font-weight: 400; }
`;

const URL_REF_ATTRS = [
  'clip-path',
  'fill',
  'stroke',
  'mask',
  'filter',
  'marker-start',
  'marker-mid',
  'marker-end',
] as const;

const normalizeUrlFragmentRefs = (root: ParentNode): void => {
  for (const attr of URL_REF_ATTRS) {
    root.querySelectorAll<SVGElement>(`[${attr}]`).forEach((element) => {
      const value = element.getAttribute(attr);
      if (!value?.includes('url(')) return;

      const fragmentMatch = value.match(/#([A-Za-z0-9_-]+)/);
      if (fragmentMatch) {
        element.setAttribute(attr, `url(#${fragmentMatch[1]})`);
      }
    });
  }
};

const prepareSvgClone = (svg: SVGSVGElement): SVGSVGElement => {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = DRAWING_SHEET_STYLES;

  const defs =
    clone.querySelector('defs') ??
    (() => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      clone.insertBefore(node, clone.firstChild);
      return node;
    })();

  defs.insertBefore(style, defs.firstChild);
  normalizeUrlFragmentRefs(clone);
  return clone;
};

const IMAGE_LOAD_TIMEOUT_MS = 20000;

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const timer = window.setTimeout(() => {
      img.onload = null;
      img.onerror = null;
      reject(new Error('таймаут загрузки изображения чертежа'));
    }, IMAGE_LOAD_TIMEOUT_MS);

    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = (error) => {
      window.clearTimeout(timer);
      reject(error);
    };
    img.src = src;
  });

type LoadedSvgImage = {
  img: HTMLImageElement;
  revoke: () => void;
};

const svgMarkupToImage = async (svgMarkup: string): Promise<LoadedSvgImage> => {
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);
  const revoke = () => URL.revokeObjectURL(blobUrl);

  try {
    const img = await loadImage(blobUrl);
    if (typeof img.decode === 'function') {
      await img.decode();
    }
    return { img, revoke };
  } catch (blobError) {
    revoke();
    // Fallback: некоторые окружения стабильнее грузят data: SVG, чем blob:.
    try {
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
      const img = await loadImage(dataUrl);
      if (typeof img.decode === 'function') {
        await img.decode();
      }
      return { img, revoke: () => undefined };
    } catch {
      throw blobError;
    }
  }
};

const canvasToBlob = (
  canvas: HTMLCanvasElement,
  type: 'image/png' | 'image/jpeg',
  quality?: number,
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Не удалось преобразовать чертёж в изображение.'));
        }
      },
      type,
      quality,
    );
  });

const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Не удалось подготовить изображение для PDF.'));
    reader.readAsDataURL(blob);
  });

type CaptureFormat = 'png' | 'jpeg';

const captureDrawingSheetBlob = async (
  node: HTMLElement,
  options: ExportImageOptions,
  format: CaptureFormat,
): Promise<Blob> => {
  const svg = node.querySelector('svg');
  if (!(svg instanceof SVGSVGElement)) {
    throw new Error('Не найден SVG-элемент чертежа для экспорта.');
  }

  const width = options.width ?? svg.width.baseVal.value;
  const height = options.height ?? svg.height.baseVal.value;
  const pixelRatio = options.pixelRatio ?? 2;

  if (width <= 0 || height <= 0) {
    throw new Error('Некорректный размер чертежа для экспорта.');
  }

  const clone = prepareSvgClone(svg);
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  let revokeObjectUrl: (() => void) | undefined;

  try {
    await inlineSvgImagesForExport(clone);

    const svgMarkup = new XMLSerializer().serializeToString(clone);
    const { img, revoke } = await svgMarkupToImage(svgMarkup);
    revokeObjectUrl = revoke;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas недоступен для экспорта.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return format === 'jpeg'
      ? await canvasToBlob(canvas, 'image/jpeg', 0.86)
      : await canvasToBlob(canvas, 'image/png');
  } catch (error) {
    throw new Error(`Не удалось сформировать изображение чертежа: ${describeUnknownError(error)}`, {
      cause: error,
    });
  } finally {
    revokeObjectUrl?.();
  }
};

/** Захват SVG-чертежа без html-to-image — стабильнее с clip-path и url(#). */
export const captureDrawingSheetPngBlob = async (
  node: HTMLElement,
  options: ExportImageOptions,
): Promise<Blob> => captureDrawingSheetBlob(node, options, 'png');

export const captureDrawingSheetJpegDataUrl = async (
  node: HTMLElement,
  options: ExportImageOptions,
): Promise<string> => blobToDataUrl(await captureDrawingSheetBlob(node, options, 'jpeg'));

export const captureDrawingSheetPngDataUrl = async (
  node: HTMLElement,
  options: ExportImageOptions,
): Promise<string> => blobToDataUrl(await captureDrawingSheetPngBlob(node, options));
