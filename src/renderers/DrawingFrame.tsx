import {
  LINE_THICK_PX,
  LINE_THIN_PX,
  SHEET_HEIGHT_PX,
  SHEET_WIDTH_PX,
} from '../domain/eskd';
import { getFrameBounds } from './drawingFrameGeometry';

/** Рамка чертежа: тонкая линия по краю листа и основная рамка с полями 20/5/5/5 мм. */
export const DrawingFrame = () => {
  const frame = getFrameBounds();

  return (
    <g className="eskd-frame">
      <rect
        x={0.5}
        y={0.5}
        width={SHEET_WIDTH_PX - 1}
        height={SHEET_HEIGHT_PX - 1}
        fill="#fff"
        stroke="#000"
        strokeWidth={LINE_THIN_PX}
      />
      <rect
        x={frame.left}
        y={frame.top}
        width={frame.width}
        height={frame.height}
        fill="none"
        stroke="#000"
        strokeWidth={LINE_THICK_PX}
      />
    </g>
  );
};
