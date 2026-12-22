import { describe, expect, it } from 'vitest';
import { layoutPresets } from '../../domain/presets';
import { previewMaterials, previewTextureSrc } from './BuyerPatternPreview';

describe('previewMaterials', () => {
  it('показывает каждый материал комплектации один раз', () => {
    for (const preset of layoutPresets) {
      const shown = previewMaterials(preset.pattern);
      expect(new Set(shown).size).toBe(shown.length);
      expect(shown).toEqual([...new Set(preset.pattern)]);
    }
  });

  it('для щётки со скребком не добавляет повтор щётки', () => {
    expect(previewMaterials(['brush', 'scraper', 'brush'])).toEqual(['brush', 'scraper']);
  });

  it('для скребка берёт лезвие модуля, а не фото ряда лезвий', () => {
    expect(previewTextureSrc('scraper')).toContain('scraper-module');
    expect(previewTextureSrc('rubber')).toContain('palette-rubber');
    expect(previewTextureSrc('pile')).toContain('palette-pile');
    expect(previewTextureSrc('brush')).toContain('palette-brush');
  });
});
