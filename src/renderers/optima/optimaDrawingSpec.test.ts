import { describe, expect, it } from 'vitest';
import { calculateOptima } from '../../domain/optima/calculate';
import { createOptimaProConfig } from '../../domain/optima/createConfig';
import { optimaCellKey } from '../../domain/optima/paint';
import { buildOptimaDrawingSpecLines } from './optimaDrawingSpec';

describe('Optima drawing specification', () => {
  it('показывает полный габарит, цвет и количество готового комплекта', () => {
    const config = { ...createOptimaProConfig(), rows: 4 };
    const lines = buildOptimaDrawingSpecLines(config, calculateOptima(config)).map((line) => line.text);

    expect(lines).toEqual([
      'Коврик Optima Pro Standard',
      'Габарит: 900 х 750 х 22 мм',
      'Цвет: Серый, RAL 7037',
      'Количество: 1 комплект',
    ]);
    expect(lines.join(' ')).not.toContain('×');
    expect(lines.join(' ')).not.toContain('…');
  });

  it('делает размеры и количество деталей понятными для сборной конфигурации', () => {
    const config = createOptimaProConfig();
    config.moduleColors = { [optimaCellKey(0, 0)]: 'ral8025' };
    const lines = buildOptimaDrawingSpecLines(config, calculateOptima(config)).map((line) => line.text);

    expect(lines).toContain('Модуль 150 х 150 мм RAL 8025');
    expect(lines).toContain('Количество: 0.02 м²');
    expect(lines.join(' ')).not.toContain('×');
  });
});
