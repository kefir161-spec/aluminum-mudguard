export type ExportImageOptions = {
  width?: number;
  height?: number;
  pixelRatio?: number;
  skipFonts?: boolean;
};

export const savePngFromBlob = (blob: Blob, fileName: string): void => {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
};
