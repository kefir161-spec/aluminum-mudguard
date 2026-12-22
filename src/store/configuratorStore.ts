import { create } from 'zustand';
import { createProject } from '../domain/projects';
import { loadStorage } from '../storage/projectStorage';
import { createAluminumSlice } from './aluminumSlice';
import { createEditorSlice } from './editorSlice';
import { createOptimaSlice } from './optimaSlice';
import { createProjectsSlice } from './projectsSlice';
import type { ConfiguratorState } from './types';

const { projects, lastOpenedProjectId } = loadStorage();
const initialProject =
  projects.find((project) => project.id === lastOpenedProjectId) ?? projects[0] ?? createProject('aluminum');

/** Единственное хранилище приложения. Состояние и действия разложены по срезам. */
export const useConfiguratorStore = create<ConfiguratorState>()((...args) => ({
  ...createEditorSlice(initialProject)(...args),
  ...createAluminumSlice(...args),
  ...createOptimaSlice(...args),
  ...createProjectsSlice(projects)(...args),
}));
