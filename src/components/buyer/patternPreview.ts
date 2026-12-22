import { profileTextures } from '../../data/profileTextures';
import type { ModuleType } from '../../domain/types';

/** Материалы комплектации по одному разу: повтор цикла в миниатюре читается как лишний материал. */
export const previewMaterials = (pattern: ModuleType[]): ModuleType[] => [...new Set(pattern)];

/** Планка — крупный фрагмент материала, скребок — одно металлическое лезвие. */
export const previewTextureSrc = (type: ModuleType): string =>
  type === 'scraper' ? profileTextures.scraper.moduleSrc : profileTextures[type].paletteSrc;
