import { profileTextures } from '../../data/profileTextures';
import { moduleDefinitions } from '../../domain/moduleDefinitions';
import type { ModuleType } from '../../domain/types';

type Props = {
  type: ModuleType;
};

export const ModulePreviewThumb = ({ type }: Props) => (
  <div className="module-preview">
    <img
      src={profileTextures[type].paletteSrc}
      alt={moduleDefinitions[type].shortName}
      className="module-preview__image"
      loading="lazy"
      draggable={false}
    />
  </div>
);
