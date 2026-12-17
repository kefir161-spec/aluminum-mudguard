import { Maximize2, Minimize2 } from 'lucide-react';
import { useRef } from 'react';
import { optimaBrushCursorCss } from '../../domain/optima/assets';
import type { OptimaProConfig } from '../../domain/optima/types';
import { useConstructorFullscreen } from '../../hooks/useConstructorFullscreen';
import { OptimaTopView } from '../../renderers/optima/OptimaTopView';
import { IconButton } from '../ui/IconButton';

type Props = {
  config: OptimaProConfig;
  onPaintCell: (col: number, row: number) => void;
  onPaintKant: () => void;
};

export const OptimaConstructorView = ({ config, onPaintCell, onPaintKant }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const {
    phase,
    isFullscreen,
    isOverlayActive,
    isAnimating,
    toggleFullscreen,
    handleTransitionEnd,
  } = useConstructorFullscreen({
    containerRef,
    toggleBtnRef,
  });

  const containerClassName = [
    'constructor-view',
    !isOverlayActive && 'constructor-view--static',
    isOverlayActive && 'constructor-view--overlay',
    phase === 'fullscreen' && 'constructor-view--fullscreen',
    isAnimating && 'constructor-view--animating',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="constructor-view-root optima-constructor"
      style={{ ['--optima-brush-cursor' as string]: optimaBrushCursorCss() }}
    >
      {isOverlayActive && (
        <div className="constructor-view-placeholder" aria-hidden="true" />
      )}

      {isOverlayActive && (
        <div
          className="constructor-fullscreen-backdrop constructor-fullscreen-backdrop--visible"
          aria-hidden="true"
        />
      )}

      <div
        ref={containerRef}
        className={containerClassName}
        onTransitionEnd={handleTransitionEnd}
      >
        <div className="constructor-canvas optima-constructor__canvas optima-constructor__canvas--brush">
          <div className="optima-top-view-frame">
            <OptimaTopView config={config} onPaintCell={onPaintCell} onPaintKant={onPaintKant} />
          </div>
        </div>

        <p className="optima-constructor__hint">Выберите цвет кисти и закрасьте модули или кант</p>

        <div className={`constructor-toolbar${isOverlayActive ? ' constructor-toolbar--floating' : ''}`}>
          <IconButton
            ref={toggleBtnRef}
            label={isFullscreen ? 'Свернуть' : 'На весь экран'}
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            disabled={isAnimating}
            className="constructor-fullscreen-btn"
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </IconButton>
          {isOverlayActive && (
            <span className="constructor-esc-hint" aria-hidden="true">
              Esc
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
