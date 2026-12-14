import {
  FRAME_MARGINS_MM,
  mm,
  SHEET_HEIGHT_PX,
  SHEET_WIDTH_PX,
} from '../domain/eskd';

export type FrameBounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

/** Внутренние границы рамки (поле чертежа) по ГОСТ 2.301. */
export const getFrameBounds = (): FrameBounds => {
  const left = mm(FRAME_MARGINS_MM.left);
  const top = mm(FRAME_MARGINS_MM.top);
  const right = SHEET_WIDTH_PX - mm(FRAME_MARGINS_MM.right);
  const bottom = SHEET_HEIGHT_PX - mm(FRAME_MARGINS_MM.bottom);
  return { left, top, right, bottom, width: right - left, height: bottom - top };
};
