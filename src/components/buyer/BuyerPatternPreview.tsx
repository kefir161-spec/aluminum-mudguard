import type { ModuleType } from '../../domain/types';
import { previewMaterials, previewTextureSrc } from './patternPreview';

type Props = {
  pattern: ModuleType[];
};

export const BuyerPatternPreview = ({ pattern }: Props) => (
  <div className="buyer-pattern-preview" aria-hidden>
    {previewMaterials(pattern).map((type) => (
      <span key={type} className={`buyer-pattern-preview__strip buyer-pattern-preview__strip--${type}`}>
        <img src={previewTextureSrc(type)} alt="" className="buyer-pattern-preview__texture" draggable={false} />
      </span>
    ))}
  </div>
);
