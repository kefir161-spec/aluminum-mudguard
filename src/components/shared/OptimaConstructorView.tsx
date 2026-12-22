import { useRef } from 'react';
import { optimaBrushCursorCss } from '../../domain/optima/assets';
import { calculateOptima } from '../../domain/optima/calculate';
import { OPTIMA_MAX_MODULES, OPTIMA_MODULE_MM } from '../../domain/optima/constants';
import { overallSizeMm } from '../../domain/optima/geometry';
import type { OptimaProConfig } from '../../domain/optima/types';
import { useConstructorFullscreen } from '../../hooks/useConstructorFullscreen';
import { OptimaTopView } from '../../renderers/optima/OptimaTopView';
import type { SizeMm } from '../../store/types';
import { FullscreenToolbar } from './FullscreenToolbar';
import { NumericMmField } from './NumericMmField';

type Props = {
  config: OptimaProConfig;
  onPaintCell: (col: number, row: number) => void;
  paintEnabled?: boolean;
  /** Задан только у покупателя: включает упрощённый вид с полями размера у полотна. */
  onBuyerSizeMm?: (size: SizeMm) => void;
};

export const OptimaConstructorView = ({
  config,
  onPaintCell,
  paintEnabled = true,
  onBuyerSizeMm,
}: Props) => {
  const buyer = onBuyerSizeMm !== undefined;
  const widthMm = overallSizeMm(config.cols, config.hasKant);
  const lengthMm = overallSizeMm(config.rows, config.hasKant);
  const optimaSize = buyer ? calculateOptima(config) : undefined;
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const {
    phase,
    isFullscreen,
    isAnimating,
    toggleFullscreen,
    handleTransitionEnd,
  } = useConstructorFullscreen({
    containerRef,
    toggleBtnRef,
  });

  const containerClassName = [
    'constructor-view',
    !isFullscreen && 'constructor-view--static',
    isFullscreen && 'constructor-view--overlay',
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
      {isFullscreen && (
        <div className="constructor-view-placeholder" aria-hidden="true" />
      )}

      {isFullscreen && (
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
          {onBuyerSizeMm && (
            <div className="buyer-canvas-sizes">
              <label className="buyer-canvas-size buyer-canvas-size--optima-width">
                <span>Ширина</span>
                <NumericMmField
                  variant="mm"
                  className="buyer-canvas-size__field"
                  value={widthMm}
                  min={OPTIMA_MODULE_MM}
                  max={overallSizeMm(OPTIMA_MAX_MODULES, true)}
                  fractionDigits={0}
                  aria-label="Ширина, мм"
                  onCommit={(value) => onBuyerSizeMm({ widthMm: value })}
                />
              </label>
              <label className="buyer-canvas-size buyer-canvas-size--optima-length">
                <span>Длина</span>
                <NumericMmField
                  variant="mm"
                  className="buyer-canvas-size__field"
                  value={lengthMm}
                  min={OPTIMA_MODULE_MM}
                  max={overallSizeMm(OPTIMA_MAX_MODULES, true)}
                  fractionDigits={0}
                  aria-label="Длина, мм"
                  onCommit={(value) => onBuyerSizeMm({ lengthMm: value })}
                />
              </label>
            </div>
          )}
        </div>

        {paintEnabled && !buyer && (
          <p className="optima-constructor__hint">Выберите цвет и нажмите на модуль</p>
        )}

        <FullscreenToolbar
          ref={toggleBtnRef}
          isFullscreen={isFullscreen}
          isAnimating={isAnimating}
          onToggle={toggleFullscreen}
        />
      </div>
    </div>
  );
};
