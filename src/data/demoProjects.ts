import { createAluminumConfig, syncCarpetDimensions } from '../domain/aluminumConfig';
import { buildStripsFromPattern } from '../domain/layoutRules';
import type { AnyProjectConfig, ModuleType, ProductConfig } from '../domain/types';

type DemoProject = Pick<
  ProductConfig,
  'id' | 'projectName' | 'clientName' | 'managerName' | 'orderWidthMm' | 'orderLengthMm'
> & { layoutPattern: ModuleType[] };

const DEMO_PROJECTS: DemoProject[] = [
  {
    id: 'demo-tc-rubber-pile',
    projectName: 'Входная группа ТЦ — Резина–Ворс',
    clientName: 'ТЦ Маяк',
    managerName: 'Менеджер А',
    orderWidthMm: 1200,
    orderLengthMm: 1800,
    layoutPattern: ['rubber', 'pile'],
  },
  {
    id: 'demo-office-pile-scraper-rubber',
    projectName: 'Офис — Ворс–Скребок–Резина',
    clientName: 'БЦ Horizon',
    managerName: 'Менеджер Б',
    orderWidthMm: 900,
    orderLengthMm: 1400,
    layoutPattern: ['pile', 'scraper', 'rubber'],
  },
  {
    id: 'demo-intensive-rubber-brush-scraper',
    projectName: 'Интенсивный вход — Резина–Щетка–Скребок',
    clientName: 'Логистический центр',
    managerName: 'Менеджер В',
    orderWidthMm: 1500,
    orderLengthMm: 2000,
    layoutPattern: ['rubber', 'scraper', 'brush'],
  },
];

export const createDemoProjects = (): ProductConfig[] =>
  DEMO_PROJECTS.map((demo) =>
    syncCarpetDimensions({
      ...createAluminumConfig(),
      ...demo,
      strips: buildStripsFromPattern(demo.layoutPattern, demo.orderWidthMm).strips,
      autoFillEnabled: true,
      fitToOrderSize: true,
    }),
  );

/** Демо узнаём и по названию: так находятся копии, сохранённые под другим id. */
export const isDemoProject = (project: AnyProjectConfig): boolean =>
  DEMO_PROJECTS.some((demo) => demo.id === project.id || demo.projectName === project.projectName);

export const hasAllDemoProjects = (projects: AnyProjectConfig[]): boolean =>
  DEMO_PROJECTS.every((demo) => projects.some((project) => project.id === demo.id)) &&
  projects.filter(isDemoProject).length === DEMO_PROJECTS.length;
