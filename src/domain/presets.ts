import type { LayoutPreset } from './types';

export type LayoutPresetGroup = 'single' | 'pair' | 'triple';

export type CatalogLayoutPreset = LayoutPreset & {
  group: LayoutPresetGroup;
};

/** Комплектации как в каталоге ПластФактор. Скребок только внутри цикла. */
export const layoutPresets: CatalogLayoutPreset[] = [
  { id: 'only-rubber', name: 'Резина', description: 'Однородное полотно из резины.', pattern: ['rubber'], group: 'single' },
  { id: 'only-pile', name: 'Ворс', description: 'Однородное полотно из ворса.', pattern: ['pile'], group: 'single' },
  { id: 'only-brush', name: 'Щетка', description: 'Однородное полотно из щетки.', pattern: ['brush'], group: 'single' },
  { id: 'rubber-pile', name: 'Резина–Ворс', description: 'Базовая комбинация для входных групп.', pattern: ['rubber', 'pile'], group: 'pair' },
  { id: 'rubber-brush', name: 'Резина–Щетка', description: 'Резина и щётка.', pattern: ['rubber', 'brush'], group: 'pair' },
  { id: 'brush-pile', name: 'Щетка–Ворс', description: 'Щётка и ворс.', pattern: ['brush', 'pile'], group: 'pair' },
  { id: 'rubber-scraper', name: 'Резина–Скребок', description: 'Резина со скребком.', pattern: ['rubber', 'scraper', 'rubber'], group: 'pair' },
  { id: 'pile-scraper', name: 'Ворс–Скребок', description: 'Ворс со скребком.', pattern: ['pile', 'scraper', 'pile'], group: 'pair' },
  { id: 'brush-scraper', name: 'Щетка–Скребок', description: 'Щётка со скребком.', pattern: ['brush', 'scraper', 'brush'], group: 'pair' },
  { id: 'rubber-scraper-brush', name: 'Резина–Скребок–Щетка', description: 'Резина, скребок и щётка.', pattern: ['rubber', 'scraper', 'brush'], group: 'triple' },
  { id: 'pile-brush-scraper', name: 'Ворс–Щетка–Скребок', description: 'Ворс, щётка и скребок.', pattern: ['pile', 'scraper', 'brush'], group: 'triple' },
  { id: 'rubber-pile-scraper', name: 'Резина–Ворс–Скребок', description: 'Резина, ворс и скребок.', pattern: ['rubber', 'scraper', 'pile'], group: 'triple' },
  { id: 'rubber-brush-pile', name: 'Резина–Щетка–Ворс', description: 'Усиленная очистка со щеткой.', pattern: ['rubber', 'brush', 'pile'], group: 'triple' },
];

export const PRESET_GROUP_LABEL: Record<LayoutPresetGroup, string> = {
  single: 'Один материал',
  pair: 'Два материала',
  triple: 'Три материала',
};

export const getLayoutPreset = (presetId: string): CatalogLayoutPreset =>
  layoutPresets.find((preset) => preset.id === presetId) ?? layoutPresets[0];
