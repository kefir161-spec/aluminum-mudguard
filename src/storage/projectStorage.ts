import { normalizeOptimaConfig } from '../domain/optima/createConfig';
import type { AnyProjectConfig, OptimaProConfig, ProductConfig } from '../domain/types';
import { isOptimaProConfig } from '../domain/types';

import { isBuyerMode } from '../app/uiMode';

const STORAGE_KEY = isBuyerMode() ? 'mudguard-projects-buyer-v3' : 'mudguard-projects-v1';

type StorageShape = {
  projects: AnyProjectConfig[];
  lastOpenedProjectId?: string;
};

const fallback: StorageShape = { projects: [] };

const migrateProject = (raw: AnyProjectConfig): AnyProjectConfig => {
  if (isOptimaProConfig(raw)) {
    return normalizeOptimaConfig(raw);
  }
  const aluminum = raw as ProductConfig;
  return { ...aluminum, kind: aluminum.kind ?? 'aluminum' };
};

export const loadStorage = (): StorageShape => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as StorageShape;
    return {
      projects: (parsed.projects ?? []).map(migrateProject),
      lastOpenedProjectId: parsed.lastOpenedProjectId,
    };
  } catch {
    return fallback;
  }
};

export const saveStorage = (data: StorageShape): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const upsertProject = (project: AnyProjectConfig): void => {
  const data = loadStorage();
  const normalized = migrateProject(project);
  const existingIndex = data.projects.findIndex((item) => item.id === normalized.id);
  if (existingIndex >= 0) {
    data.projects[existingIndex] = normalized;
  } else {
    data.projects.unshift(normalized);
  }
  data.lastOpenedProjectId = normalized.id;
  saveStorage(data);
};

export const deleteProjectById = (projectId: string): void => {
  const data = loadStorage();
  data.projects = data.projects.filter((project) => project.id !== projectId);
  if (data.lastOpenedProjectId === projectId) {
    data.lastOpenedProjectId = data.projects[0]?.id;
  }
  saveStorage(data);
};

export type { OptimaProConfig };
