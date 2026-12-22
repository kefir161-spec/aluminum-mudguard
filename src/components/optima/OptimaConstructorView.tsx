import { Maximize2, Minimize2 } from 'lucide-react';
import { useRef } from 'react';
import { optimaBrushCursorCss } from '../../domain/optima/assets';
import { calculateOptima } from '../../domain/optima/calculate';
import { overallSizeMm } from '../../domain/optima/geometry';
import type { OptimaProConfig } from '../../domain/optima/types';
import { useConstructorFullscreen } from '../../hooks/useConstructorFullscreen';
import { OptimaTopView } from '../../renderers/optima/OptimaTopView';
import { NumericMmField } from '../NumericMmField';
import { IconButton } from '../ui/IconButton';

type Props = {
  config: OptimaProConfig;
  onPaintCell: (col: number, row: number) => void;
  paintEnabled?: boolean;
  buyer?: boolean;
  onSizeMm?: (partial: { widthMm?: number; lengthMm?: number }) => void;
};

export const OptimaConstructorView = ({
  config,
  onPaintCell,
  paintEnabled = true,
  buyer = false,
  onSizeMm,
}: Props) => {
  const widthMm = overallSizeMm(config.cols, config.hasKant);
  const lengthMm = overallSizeMm(config.rows, config.hasKant);
  const optimaSize = buyer ? calculateOptima(config) : undefined;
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
        <div
          className={`constructor-canvas optima-constructor__canvas${paintEnabled ? ' optima-constructor__canvas--brush' : ''}`}
        >
          <div
            className="optima-preview-stage"
            style={
              optimaSize && !isFullscreen
                ? {
                    ['--buyer-stage-w' as string]: String(optimaSize.overallWidthMm),
                    ['--buyer-stage-h' as string]: String(optimaSize.overallLengthMm),
                    ['--buyer-stage-aspect' as string]: `${optimaSize.overallWidthMm} / ${optimaSize.overallLengthMm}`,
                  }
                : undefined
            }
          >
            <div className="optima-top-view-frame">
              <OptimaTopView
                config={config}
                interactive={paintEnabled}
                onPaintCell={paintEnabled ? onPaintCell : undefined}
              />
            </div>
          </div>
          {buyer && onSizeMm && (
            <div className="buyer-canvas-sizes">
              <label className="buyer-canvas-size buyer-canvas-size--optima-width">
                <span>Ширина</span>
                <NumericMmField
                  variant="mm"
                  className="buyer-canvas-size__field"
                  value={widthMm}
                  min={150}
                  max={150 * 41}
                  fractionDigits={0}
                  aria-label="Ширина, мм"
                  onCommit={(value) => onSizeMm({ widthMm: value })}
                />
              </label>
              <label className="buyer-canvas-size buyer-canvas-size--optima-length">
                <span>Длина</span>
                <NumericMmField
                  variant="mm"
                  className="buyer-canvas-size__field"
                  value={lengthMm}
                  min={150}
                  max={150 * 41}
                  fractionDigits={0}
                  aria-label="Длина, мм"
                  onCommit={(value) => onSizeMm({ lengthMm: value })}
                />
              </label>
            </div>
          )}
        </div>

        {paintEnabled && !buyer && (
          <p className="optima-constructor__hint">Выберите цвет и нажмите на модуль</p>
        )}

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
