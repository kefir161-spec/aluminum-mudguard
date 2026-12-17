import { BookOpen, Maximize2, Minimize2 } from 'lucide-react';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ProductConfig } from '../domain/types';
import { useConstructorFullscreen } from '../hooks/useConstructorFullscreen';
import { useElementSize } from '../hooks/useElementSize';
import { useStripKeyboardNavigation } from '../hooks/useStripKeyboardNavigation';
import { buildLayoutGeometry } from '../renderers/layoutGeometry';
import { getTopViewChrome, getTopViewDrawable, TOP_VIEW_MAT_SIZE_FACTOR } from '../renderers/topViewLayout';
import { TopViewRenderer } from '../renderers/TopViewRenderer';
import { IconButton } from './ui/IconButton';
import { Button } from './ui/Button';

type Viewport = { width: number; height: number };

type Props = {
  config: ProductConfig;
  selectedStripId?: string;
  onStripClick: (stripId: string) => void;
  onStripRemove: (stripId: string) => void;
  onOpenHelp: () => void;
};

export const ConstructorView = ({ config, selectedStripId, onStripClick, onStripRemove, onOpenHelp }: Props) => {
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

  const emptyGuideStyle = useMemo(() => {
    if (config.strips.length > 0) return undefined;
    const viewport = renderProfile.viewport;
    if (!viewport) return undefined;

    const chrome = getTopViewChrome(renderProfile.isFullscreen, viewport);
    const drawable = getTopViewDrawable(chrome);
    const layout = buildLayoutGeometry(
      config,
      drawable.width,
      drawable.height,
      drawable.originX,
      drawable.originY,
      { fit: 'contain', align: 'start', sizeFactor: TOP_VIEW_MAT_SIZE_FACTOR },
    );

    // SVG: viewBox = chrome, preserveAspectRatio xMidYMin meet
    const scale = Math.min(viewport.width / chrome.viewWidth, viewport.height / chrome.viewHeight);
    const offsetX = (viewport.width - chrome.viewWidth * scale) / 2;
    const offsetY = 0;
    const centerX = offsetX + (layout.outerX + layout.outerWidthPx / 2) * scale;
    const centerY = offsetY + (layout.outerY + layout.outerHeightPx / 2) * scale;

    return {
      left: centerX,
      top: centerY,
      width: Math.max(160, Math.min(390, layout.outerWidthPx * scale - 24)),
    };
  }, [config, renderProfile.isFullscreen, renderProfile.viewport]);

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
        <div ref={canvasRef} className="constructor-canvas">
          <TopViewRenderer
            config={config}
            selectedStripId={selectedStripId}
            onStripClick={onStripClick}
            onStripRemove={onStripRemove}
            isFullscreen={renderProfile.isFullscreen}
            viewport={renderProfile.viewport}
          />
          {config.strips.length === 0 && (
            <div className="constructor-empty-guide" style={emptyGuideStyle}>
              <h2>Соберите первый ковёр</h2>
              <p>
                В «Параметры» укажите размеры. В «Профили» добавьте нужную последовательность и
                нажмите «Автозаполнить остаток» — или выберите готовую комбинацию.
              </p>
              <Button variant="primary" size="sm" onClick={onOpenHelp}>
                <BookOpen size={15} aria-hidden />
                Показать инструкцию
              </Button>
            </div>
          )}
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
