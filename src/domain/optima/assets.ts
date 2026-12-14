/** Префикс Vite base (на GitHub Pages — `/aluminum-mudguard/`). */
const withBase = (path: string): string => {
  const base = import.meta.env.BASE_URL || '/';
  const prefix = base.endsWith('/') ? base : `${base}/`;
  return `${prefix}${path.replace(/^\//, '')}`;
};

/** Углы взяты из своих позиций на эталонной сборке «Optima Brush 15 блоков». */
export const OPTIMA_MODULE_SRC = withBase('assets/optima/module_tile_v2.webp?v=9');
export const OPTIMA_KANT_SRC = withBase('assets/optima/kant_v2.webp?v=9');
export const OPTIMA_CORNER_NW_SRC = withBase('assets/optima/corner_nw_v6.webp?v=16');
export const OPTIMA_CORNER_NE_SRC = withBase('assets/optima/corner_ne_v6.webp?v=16');
export const OPTIMA_CORNER_SE_SRC = withBase('assets/optima/corner_se_v6.webp?v=16');
export const OPTIMA_CORNER_SW_SRC = withBase('assets/optima/corner_sw_v6.webp?v=16');

export const OPTIMA_BRUSH_CURSOR_PNG = withBase('assets/optima/brush-cursor.png');
export const OPTIMA_BRUSH_CURSOR_SVG = withBase('assets/optima/brush-cursor.svg');

export const OPTIMA_EXPORT_IMAGE_URLS = [
  OPTIMA_MODULE_SRC,
  OPTIMA_KANT_SRC,
  OPTIMA_CORNER_NW_SRC,
  OPTIMA_CORNER_NE_SRC,
  OPTIMA_CORNER_SE_SRC,
  OPTIMA_CORNER_SW_SRC,
] as const;

export const optimaBrushCursorCss = (): string =>
  `url('${OPTIMA_BRUSH_CURSOR_PNG}') 5 26, url('${OPTIMA_BRUSH_CURSOR_SVG}') 4 28, crosshair`;
