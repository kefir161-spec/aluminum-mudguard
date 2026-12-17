import { describe, expect, it } from 'vitest';
import { calculateOptima } from '../../domain/optima/calculate';
import { createOptimaProConfig } from '../../domain/optima/createConfig';
import { optimaCellKey } from '../../domain/optima/paint';
import { buildOptimaDrawingSpecRows } from './optimaDrawingSpec';

describe('Optima drawing specification', () => {
  it('даёт табличные строки комплектации в штуках', () => {
    const config = { ...createOptimaProConfig(), rows: 4 };
    const calc = calculateOptima(config);
    const rows = buildOptimaDrawingSpecRows(config, calc);

    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.count > 0 && Number.isInteger(row.count))).toBe(true);
    expect(rows.some((row) => row.label.startsWith('Модуль 150х150'))).toBe(true);
    expect(rows.map((row) => row.label).join(' ')).not.toMatch(/Габарит|Цвет:|комплект|м²/i);
  });

  it('считает модули по цветам в штуках для сборной раскладки', () => {
    const config = createOptimaProConfig();
    config.moduleColors = { [optimaCellKey(0, 0)]: 'ral8025' };
    const calc = calculateOptima(config);
    const rows = buildOptimaDrawingSpecRows(config, calc);

    expect(rows).toContainEqual({ label: 'Модуль 150х150 RAL 8025', count: 1 });
    expect(rows.some((row) => row.label.includes('RAL 7037') && row.count > 0)).toBe(true);
    if (calc.hasKant) {
      expect(rows.some((row) => row.label.includes('Кант 1'))).toBe(true);
      expect(rows.some((row) => row.label.includes('Угол'))).toBe(true);
    }
  });
});
