import type { ModuleDefinition, ModuleType } from './types';

export const moduleDefinitions: Record<ModuleType, ModuleDefinition> = {
  rubber: {
    shortName: 'Резина',
    description: 'Рифленая резиновая вставка для снятия грубой грязи и влаги.',
  },
  pile: {
    shortName: 'Ворс',
    description: 'Волокнистая вставка для удержания мелкой грязи и пыли.',
  },
  brush: {
    shortName: 'Щетка',
    description: 'Жесткая щетина для интенсивной очистки подошвы.',
  },
  scraper: {
    shortName: 'Скребок',
    description: 'Металлический профиль для снятия плотных загрязнений.',
  },
};

export const moduleTypeOrder: ModuleType[] = ['rubber', 'pile', 'brush', 'scraper'];
