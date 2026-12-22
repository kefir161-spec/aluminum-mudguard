import { createDemoProjects, hasAllDemoProjects, isDemoProject } from '../data/demoProjects';
import { createProject, isDefaultProjectName, normalizeProject, touchProject } from '../domain/projects';
import { cloneAsCompareVariant, findCompareVariant } from '../domain/projectVariants';
import type { AnyProjectConfig } from '../domain/types';
import { getProjectKind } from '../domain/types';
import { deleteProjectById, upsertProject } from '../storage/projectStorage';
import { openedProjectState } from './editorSlice';
import type { ProjectsSlice, SliceCreator } from './types';

/** Ставит проект первым в списке, заменяя прежнюю версию. */
const withProjectOnTop = (projects: AnyProjectConfig[], project: AnyProjectConfig): AnyProjectConfig[] => [
  project,
  ...projects.filter((item) => item.id !== project.id),
];

export const createProjectsSlice =
  (initialProjects: AnyProjectConfig[]): SliceCreator<ProjectsSlice> =>
  (set, get) => ({
    projects: initialProjects,
    kindDrafts: {},

    switchProductKind: (kind) => {
      const { config, kindDrafts } = get();
      const currentKind = getProjectKind(config);
      if (currentKind === kind) return;

      const draft = kindDrafts[kind];
      const name = isDefaultProjectName(config.projectName) ? undefined : config.projectName;
      set({
        ...openedProjectState(draft ? normalizeProject(draft) : createProject(kind, name)),
        kindDrafts: { ...kindDrafts, [currentKind]: config },
        activeTab: 'constructor',
      });
    },

    newProject: (projectName) =>
      set(({ config }) => openedProjectState(createProject(getProjectKind(config), projectName))),

    saveCurrentProject: () => {
      const saved = touchProject(get().config);
      upsertProject(saved);
      set(({ projects }) => ({ config: saved, projects: withProjectOnTop(projects, saved) }));
    },

    persistDraft: () => {
      const { config } = get();
      upsertProject(config);
      set(({ projects }) => ({ projects: withProjectOnTop(projects, config) }));
    },

    saveAsVariant: (slot) => {
      const { config, projects } = get();
      const variant = cloneAsCompareVariant(config, slot);
      const replaced = findCompareVariant(projects, getProjectKind(config), slot);
      if (replaced) deleteProjectById(replaced.id);
      upsertProject(variant);
      set({ projects: [variant, ...projects.filter((project) => project !== replaced)] });
    },

    loadProject: (projectId) => {
      const project = get().projects.find((item) => item.id === projectId);
      if (project) set(openedProjectState(normalizeProject(project)));
    },

    deleteProject: (projectId) => {
      deleteProjectById(projectId);
      const { config, projects } = get();
      const remaining = projects.filter((project) => project.id !== projectId);
      set({
        projects: remaining,
        ...(config.id === projectId && openedProjectState(remaining[0] ?? createProject('aluminum'))),
      });
    },

    loadDemoProjects: () => {
      const { projects } = get();
      if (hasAllDemoProjects(projects)) return;
      set({ projects: [...createDemoProjects(), ...projects.filter((project) => !isDemoProject(project))] });
    },
  });
