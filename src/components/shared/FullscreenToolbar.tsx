import { Maximize2, Minimize2 } from 'lucide-react';
import type { Ref } from 'react';
import { IconButton } from '../ui/IconButton';

type Props = {
  ref: Ref<HTMLButtonElement>;
  isFullscreen: boolean;
  isAnimating: boolean;
  onToggle: () => void;
};

export const FullscreenToolbar = ({ ref, isFullscreen, isAnimating, onToggle }: Props) => (
  <div className={`constructor-toolbar${isFullscreen ? ' constructor-toolbar--floating' : ''}`}>
    <IconButton
      ref={ref}
      label={isFullscreen ? 'Свернуть' : 'На весь экран'}
      onClick={onToggle}
      aria-pressed={isFullscreen}
      disabled={isAnimating}
      className="constructor-fullscreen-btn"
    >
      {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
    </IconButton>
    {isFullscreen && (
      <span className="constructor-esc-hint" aria-hidden="true">
        Esc
      </span>
    )}
  </div>
);
