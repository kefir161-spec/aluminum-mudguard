import { isBuyerMode } from '../app/uiMode';
import { normalizeProject } from '../domain/projects';
import type { AnyProjectConfig } from '../domain/types';

/** Проекты менеджера и черновик покупателя не пересекаются, даже если открыты в одном браузере. */
const STORAGE_KEY = isBuyerMode() ? 'mudguard-projects-buyer-v3' : 'mudguard-projects-v1';

type StorageShape = {
  projects: AnyProjectConfig[];
  lastOpenedProjectId?: string;
};

export const loadStorage = (): StorageShape => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { projects: [] };
    const { projects = [], lastOpenedProjectId } = JSON.parse(raw) as Partial<StorageShape>;
    return { projects: projects.map(normalizeProject), lastOpenedProjectId };
  } catch {
    return { projects: [] };
  }
};

const saveStorage = (data: StorageShape): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const upsertProject = (project: AnyProjectConfig): void => {
  const { projects } = loadStorage();
  const existingIndex = projects.findIndex((item) => item.id === project.id);
  if (existingIndex >= 0) projects[existingIndex] = project;
  else projects.unshift(project);
  saveStorage({ projects, lastOpenedProjectId: project.id });
};

export const deleteProjectById = (projectId: string): void => {
  const data = loadStorage();
  const projects = data.projects.filter((project) => project.id !== projectId);
  const lastOpenedProjectId =
    data.lastOpenedProjectId === projectId ? projects[0]?.id : data.lastOpenedProjectId;
  saveStorage({ projects, lastOpenedProjectId });
};
