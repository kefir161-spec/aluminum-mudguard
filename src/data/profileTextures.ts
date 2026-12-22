import brushModuleUrl from '../assets/profiles/brush-module.webp';
import brushPaletteUrl from '../assets/profiles/palette-brush.webp';
import pilePaletteUrl from '../assets/profiles/palette-pile.webp';
import rubberPaletteUrl from '../assets/profiles/palette-rubber.webp';
import scraperPaletteUrl from '../assets/profiles/palette-scraper.webp';
import pileModuleUrl from '../assets/profiles/pile-module.webp';
import rubberModuleUrl from '../assets/profiles/rubber-module.webp';
import scraperModuleUrl from '../assets/profiles/scraper-module.webp';
import { getStripNominalWidth } from '../domain/layoutRules';
import type { ModuleType } from '../domain/types';

/** Длина профиля на исходном фото `*-module.webp`. */
const MODULE_LENGTH_MM = 1000;
/** Повторяемый участок середины профиля. */
const TILE_LENGTH_MM = 300;
/** Доля фото, занятая торцевой заглушкой: 166 px из 12 000 px. */
const CAP_LENGTH_RATIO = 166 / 12_000;

type ProfileTexture = {
  /** Профиль целиком — для полотна и чертежа. */
  moduleSrc: string;
  /** Крупный фрагмент материала — для карточек выбора. */
  paletteSrc: string;
};

export const profileTextures: Record<ModuleType, ProfileTexture> = {
  rubber: { moduleSrc: rubberModuleUrl, paletteSrc: rubberPaletteUrl },
  pile: { moduleSrc: pileModuleUrl, paletteSrc: pilePaletteUrl },
  brush: { moduleSrc: brushModuleUrl, paletteSrc: brushPaletteUrl },
  scraper: { moduleSrc: scraperModuleUrl, paletteSrc: scraperPaletteUrl },
};

export const getLengthPxPerMm = (stripLengthPx: number, totalLengthMm: number): number =>
  totalLengthMm > 0 ? stripLengthPx / totalLengthMm : 0;

/** Ширина профиля на экране (поперёк длины ковра), px. */
export const getStripWidthPx = (type: ModuleType, widthScale: number): number =>
  getStripNominalWidth(type) * widthScale;

/** Длина одного тайла текстуры вдоль ковра, px. */
export const getTileLengthPx = (lengthPxPerMm: number): number => TILE_LENGTH_MM * lengthPxPerMm;

/** Длина эталонного модуля на экране, px. */
export const getModuleLengthPx = (lengthPxPerMm: number): number => MODULE_LENGTH_MM * lengthPxPerMm;

/** Длина торцевой заглушки, px: пропорционально длине модуля на экране. */
export const getSourceCapLengthPx = (moduleLengthPx: number): number => CAP_LENGTH_RATIO * moduleLengthPx;