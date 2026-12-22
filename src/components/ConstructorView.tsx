import { BookOpen, Maximize2, Minimize2 } from 'lucide-react';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ProductConfig } from '../domain/types';
import { useConstructorFullscreen } from '../hooks/useConstructorFullscreen';
import { useElementSize } from '../hooks/useElementSize';
import { useStripKeyboardNavigation } from '../hooks/useStripKeyboardNavigation';
import { buildLayoutGeometry } from '../renderers/layoutGeometry';
import {
  getTopViewChrome,
  getTopViewDrawable,
  getTopViewScreenPlacement,
  TOP_VIEW_MAT_SIZE_FACTOR,
} from '../renderers/topViewLayout';
import { TopViewRenderer } from '../renderers/TopViewRenderer';
import { BuyerCanvasSizeFields, BuyerPitNote } from './buyer/BuyerCanvasSizeFields';
import { IconButton } from './ui/IconButton';
import { Button } from './ui/Button';

type Viewport = { width: number; height: number };

type Props = {
  config: ProductConfig;
  selectedStripId?: string;
  onStripClick: (stripId: string) => void;
  onStripRemove: (stripId: string) => void;
  onOpenHelp: () => void;
  buyer?: boolean;
  onBuyerWidthMm?: (value: number) => void;
  onBuyerLengthMm?: (value: number) => void;
};

export const ConstructorView = ({
  config,
  selectedStripId,
  onStripClick,
  onStripRemove,
  onOpenHelp,
  buyer = false,
  onBuyerWidthMm,
  onBuyerLengthMm,
}: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const placeholderRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const pendingExitViewportRef = useRef<Viewport | undefined>(undefined);

  const [renderProfile, setRenderProfile] = useState<{ isFullscreen: boolean; viewport?: Viewport }>({
    isFullscreen: false,
  });

  const prepareExitViewport = useCallback(() => {
    pendingExitViewportRef.current = readViewport(placeholderRef.current);
  }, []);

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
    onBeforeLeave: prepareExitViewport,
  });

  const { ref: canvasRef, size: canvasSize } = useElementSize<HTMLDivElement>(true, isFullscreen);

  useStripKeyboardNavigation({
    strips: config.strips,
    selectedStripId,
    onSelect: onStripClick,
  });

  useLayoutEffect(() => {
    if (phase === 'entering') return;

    if (phase === 'idle' && pendingExitViewportRef.current) {
      const target = pendingExitViewportRef.current;
      pendingExitViewportRef.current = undefined;
      setRenderProfile({ isFullscreen: false, viewport: target });
      return;
    }

    const element = canvasRef.current;
    if (!element) return;

    const nextViewport = readViewport(element);
    if (!nextViewport) return;

    const nextIsFullscreen = phase !== 'idle';

    setRenderProfile((current) => {
      if (
        current.isFullscreen === nextIsFullscreen &&
        current.viewport?.width === nextViewport.width &&
        current.viewport?.height === nextViewport.height
      ) {
        return current;
      }
      return { isFullscreen: nextIsFullscreen, viewport: nextViewport };
    });
  }, [phase, canvasSize.width, canvasSize.height, canvasRef]);

  const containerClassName = [
    'constructor-view',
    isOverlayActive && 'constructor-view--overlay',
    phase === 'fullscreen' && 'constructor-view--fullscreen',
    isAnimating && 'constructor-view--animating',
  ]
    .filter(Boolean)
    .join(' ');

  const sizeFieldsStacked = buyer;
  const buyerStageAspect = useMemo(() => {
    if (!buyer) return undefined;
    const layout = buildLayoutGeometry(config, 1000, 1000, 0, 0, {
      fit: 'contain',
      align: 'center',
      sizeFactor: 1,
    });
    return `${layout.overallLengthMm} / ${layout.overallWidthMm}`;
  }, [buyer, config]);

  const emptyGuideStyle = useMemo(() => {
    if (config.strips.length > 0) return undefined;
    const viewport = renderProfile.viewport;
    if (!viewport) return undefined;

    const chrome = getTopViewChrome(renderProfile.isFullscreen, viewport, { buyer });
    const drawable = getTopViewDrawable(chrome);
    const layout = buildLayoutGeometry(
      config,
      drawable.width,
      drawable.height,
      drawable.originX,
      drawable.originY,
      { fit: 'contain', align: buyer ? 'center' : 'start', sizeFactor: buyer ? 1 : TOP_VIEW_MAT_SIZE_FACTOR },
    );

    const { scale, toX, toY } = getTopViewScreenPlacement(viewport, chrome, buyer);
    const centerX = toX(layout.outerX + layout.outerWidthPx / 2);
    const centerY = toY(layout.outerY + layout.outerHeightPx / 2);

    return {
      left: centerX,
      top: centerY,
      width: Math.max(160, Math.min(390, layout.outerWidthPx * scale - 24)),
    };
  }, [buyer, config, renderProfile.isFullscreen, renderProfile.viewport]);

  return (
    <div className="constructor-view-root">
      {isOverlayActive && (
        <div ref={placeholderRef} className="constructor-view-placeholder" aria-hidden="true" />
      )}

      {isOverlayActive && (
        <div className="constructor-fullscreen-backdrop constructor-fullscreen-backdrop--visible" aria-hidden="true" />
      )}

      <div
        ref={containerRef}
        className={containerClassName}
        onTransitionEnd={handleTransitionEnd}
      >
        <div className={`constructor-canvas${sizeFieldsStacked ? ' constructor-canvas--stacked' : ''}`}>
          {sizeFieldsStacked && onBuyerWidthMm && onBuyerLengthMm && (
            <BuyerCanvasSizeFields
              config={config}
              onWidthMm={onBuyerWidthMm}
              onLengthMm={onBuyerLengthMm}
            />
          )}
          <div
            ref={canvasRef}
            className="constructor-canvas__stage"
            style={
              buyer && buyerStageAspect && !renderProfile.isFullscreen
                ? { ['--buyer-stage-aspect' as string]: buyerStageAspect }
                : undefined
            }
          >
          <TopViewRenderer
            config={config}
            selectedStripId={selectedStripId}
            onStripClick={buyer ? () => undefined : onStripClick}
            onStripRemove={buyer ? () => undefined : onStripRemove}
            isFullscreen={renderProfile.isFullscreen}
            viewport={renderProfile.viewport}
            hideRemainder={buyer}
            hideDimensions={buyer}
            sizeFactor={buyer ? 1 : TOP_VIEW_MAT_SIZE_FACTOR}
            align={buyer ? 'center' : 'start'}
          />
          {config.strips.length === 0 && (
            <div className="constructor-empty-guide" style={emptyGuideStyle}>
              <h2>{buyer ? 'Выберите комплектацию' : 'Соберите первый ковёр'}</h2>
              <p>
                {buyer
                  ? 'Укажите ширину и длину.'
                  : 'В «Параметры» укажите размеры. В «Профили» добавьте нужную последовательность и нажмите «Автозаполнить остаток» — или выберите готовую комбинацию.'}
              </p>
              <Button variant="primary" size="sm" onClick={onOpenHelp}>
                <BookOpen size={15} aria-hidden />
                Показать инструкцию
              </Button>
            </div>
          )}
          </div>
          {buyer && <BuyerPitNote config={config} />}
        </div>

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

const readViewport = (element: HTMLElement | null | undefined): Viewport | undefined => {
  if (!element) return undefined;
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return undefined;
  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
};
