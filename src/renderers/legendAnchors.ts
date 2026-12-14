import { moduleDefinitions } from '../domain/moduleDefinitions';
import type { ModuleType, Strip } from '../domain/types';
import type { LayoutRect } from './layoutGeometry';

export type LegendAnchor = {
  type: ModuleType;
  y: number;
  label: string;
};

/** Первое вхождение каждого типа планки сверху вниз — для выносок. */
export const buildLegendAnchors = (layoutRects: LayoutRect[], strips: Strip[]): LegendAnchor[] => {
  const seen = new Set<ModuleType>();
  const anchors: LegendAnchor[] = [];

  for (const rect of layoutRects) {
    if (rect.kind !== 'strip' || !rect.stripId) continue;
    const strip = strips.find((item) => item.id === rect.stripId);
    if (!strip || seen.has(strip.type)) continue;
    seen.add(strip.type);
    anchors.push({
      type: strip.type,
      y: rect.y + rect.height / 2,
      label: `Планка "${moduleDefinitions[strip.type].shortName}"`,
    });
  }

  return anchors;
};
