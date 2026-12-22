import { profileTextureConfig } from '../../data/profileTextures';
import type { ModuleType } from '../../domain/types';

type Props = {
  pattern: ModuleType[];
};

/** Материалы комплектации по одному разу: повтор цикла в миниатюре читается как лишний материал. */
export const previewMaterials = (pattern: ModuleType[]): ModuleType[] => {
  const seen = new Set<ModuleType>();
  return pattern.filter((type) => {
    if (seen.has(type)) return false;
    seen.add(type);
    return true;
  });
};

/** Планка — крупный фрагмент материала, скребок — одно металлическое лезвие. */
export const previewTextureSrc = (type: ModuleType): string | null => {
  const config = profileTextureConfig[type];
  if (type === 'scraper') return config.moduleSrc ?? config.paletteSrc;
  return config.paletteSrc ?? config.moduleSrc;
};

export const BuyerPatternPreview = ({ pattern }: Props) => (
  <div className="buyer-pattern-preview" aria-hidden>
    {previewMaterials(pattern).map((type) => {
      const src = previewTextureSrc(type);
      return (
        <span key={type} className={`buyer-pattern-preview__strip buyer-pattern-preview__strip--${type}`}>
          {src && <img src={src} alt="" className="buyer-pattern-preview__texture" draggable={false} />}
        </span>
      );
    })}
  </div>
);
