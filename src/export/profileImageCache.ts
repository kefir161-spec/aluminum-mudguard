const XLINK_NS = 'http://www.w3.org/1999/xlink';
/** Достаточно для чертежа A3; исходные PNG до ~2 МБ иначе раздувают SVG. */
const MAX_EXPORT_EDGE_PX = 512;

const imageDataUrlCache = new Map<string, string>();

const resolveAssetUrl = (url: string): string => new URL(url, window.location.href).href;

export const normalizeAssetKey = (url: string): string => {
  try {
    return new URL(url, window.location.origin).pathname;
  } catch {
    return url;
  }
};

const blobToDataURL = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Не удалось преобразовать изображение в data URL.'));
    reader.readAsDataURL(blob);
  });

const canvasHasTransparency = (ctx: CanvasRenderingContext2D, width: number, height: number): boolean => {
  const { data } = ctx.getImageData(0, 0, width, height);
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) return true;
  }
  return false;
};

/**
 * JPEG убивает альфу → чёрные «уши» у скруглённых углов Optima на PDF.
 * Если есть прозрачность — PNG, иначе JPEG (алюминий без альфы).
 */
const compressImageForExport = async (blob: Blob): Promise<string> => {
  if (typeof createImageBitmap !== 'function') {
    return blobToDataURL(blob);
  }

  const bitmap = await createImageBitmap(blob);
  try {
    const scale = Math.min(1, MAX_EXPORT_EDGE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return blobToDataURL(blob);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);

    if (canvasHasTransparency(ctx, width, height)) {
      return canvas.toDataURL('image/png');
    }
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    bitmap.close();
  }
};

const cacheImageDataUrl = async (url: string): Promise<string> => {
  const key = normalizeAssetKey(url);
  const cached = imageDataUrlCache.get(key);
  if (cached) return cached;

  const response = await fetch(resolveAssetUrl(url));
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} для ${url}`);
  }

  const dataUrl = await compressImageForExport(await response.blob());
  imageDataUrlCache.set(key, dataUrl);
  return dataUrl;
};

const readImageHref = (image: SVGImageElement): string =>
  image.getAttribute('href') ||
  image.getAttributeNS(XLINK_NS, 'href') ||
  image.href?.baseVal ||
  '';

const writeImageHref = (image: SVGImageElement, href: string): void => {
  image.setAttribute('href', href);
  image.setAttributeNS(XLINK_NS, 'href', href);
};

/**
 * Подставляет сжатые data URL в <image> клона SVG.
 * Обрабатывает только изображения текущего листа: иначе Optima-экспорт зря
 * декодирует длинные алюминиевые текстуры 338×12000 px.
 */
export const inlineSvgImagesForExport = async (svg: SVGSVGElement): Promise<void> => {
  const images = [...svg.querySelectorAll('image')] as SVGImageElement[];
  if (images.length === 0) return;

  const uniqueHrefs = [
    ...new Set(
      images
        .map((image) => readImageHref(image))
        .filter((href) => Boolean(href) && !href.startsWith('data:')),
    ),
  ];

  await Promise.all(uniqueHrefs.map((href) => cacheImageDataUrl(href)));

  for (const image of images) {
    const rawHref = readImageHref(image);
    if (!rawHref || rawHref.startsWith('data:')) continue;
    writeImageHref(image, await cacheImageDataUrl(rawHref));
  }
};
