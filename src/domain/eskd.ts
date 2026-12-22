import type { ProductConfig } from './types';

/**
 * Константы и помощники для оформления чертежа по ЕСКД.
 * - ГОСТ 2.301 — форматы и рамка;
 * - ГОСТ 2.302 — масштабы;
 * - ГОСТ 2.303 — линии;
 * - ГОСТ 2.104 — основная надпись.
 */

/** Масштаб отрисовки листа: пикселей на миллиметр листа. */
const SHEET_PX_PER_MM = 3;

/** Формат A3 (горизонтальный) по ГОСТ 2.301. */
const SHEET_A3 = {
  widthMm: 420,
  heightMm: 297,
} as const;

export const SHEET_WIDTH_PX = SHEET_A3.widthMm * SHEET_PX_PER_MM;
export const SHEET_HEIGHT_PX = SHEET_A3.heightMm * SHEET_PX_PER_MM;

/** Поля рамки по ГОСТ 2.301: 20 мм слева (под подшивку), по 5 мм с остальных сторон. */
export const FRAME_MARGINS_MM = {
  left: 20,
  top: 5,
  right: 5,
  bottom: 5,
} as const;

/** Толщины линий по ГОСТ 2.303 (в мм), приведённые к px листа. */
const LINE_MM = {
  thick: 0.7, // сплошная основная (s)
  thin: 0.3, // сплошная тонкая (s/2…s/3)
} as const;

export const LINE_THICK_PX = LINE_MM.thick * SHEET_PX_PER_MM;
export const LINE_THIN_PX = LINE_MM.thin * SHEET_PX_PER_MM;

/** Габариты основной надписи (форма 1) по ГОСТ 2.104, мм. */
export const TITLE_BLOCK_MM = {
  width: 185,
  height: 55,
} as const;

/** Наименование организации-изготовителя (графа 9 основной надписи). */
export const ESKD_ORG_NAME = 'Алюминиевые решётки';

/** mm → px листа. */
export const mm = (value: number): number => value * SHEET_PX_PER_MM;

const hashCode = (value: string): number => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
};

/** Обозначение документа (графа 2) по шаблону предприятия: АМ-XXXX СБ. */
export const deriveDesignation = (config: ProductConfig): string => {
  const code = String(hashCode(config.id) % 10000).padStart(4, '0');
  return `АМ-${code} СБ`;
};

/** Наименование изделия (графа 1): из имени проекта или значение по умолчанию. */
export const deriveProductName = (config: ProductConfig): string => {
  const name = config.projectName.trim();
  if (!name || name.toLowerCase() === 'новый проект') {
    return 'Покрытие грязезащитное модульное';
  }
  return name;
};

/** Наименование документа (вторая строка графы 1). */
export const ESKD_DOCUMENT_TITLE = 'Условная схема для сборки ковра';
