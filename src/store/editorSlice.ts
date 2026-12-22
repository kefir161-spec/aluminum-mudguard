import { clampCarpetCount } from '../domain/carpetCount';
import { clampDrawingComment } from '../domain/drawingComment';
import { touchProject } from '../domain/projects';
import type { AnyProjectConfig } from '../domain/types';
import { isAluminumConfig } from '../domain/types';
import type { ConfiguratorState, EditorSlice, SliceCreator } from './types';

const MAX_UNDO = 40;

/** Состояние редактора сразу после открытия проекта: история и предупреждения относятся к прежнему. */
export const openedProjectState = (
  config: AnyProjectConfig,
): Pick<ConfiguratorState, 'config' | 'selectedStripId' | 'undoStack' | 'stripActionWarning'> => ({
  config,
  selectedStripId: isAluminumConfig(config) ? config.strips[0]?.id : undefined,
  undoStack: [],
  stripActionWarning: undefined,
});

export const createEditorSlice =
  (initialConfig: AnyProjectConfig): SliceCreator<EditorSlice> =>
  (set, get) => ({
    ...openedProjectState(initialConfig),
    activeTab: 'constructor',

    setActiveTab: (activeTab) => set({ activeTab }),

    pushUndo: () =>
      set(({ config, selectedStripId, undoStack }) => ({
        undoStack: [...undoStack, { config, selectedStripId }].slice(-MAX_UNDO),
      })),

    undoLastChange: () => {
      const { undoStack } = get();
      const previous = undoStack.at(-1);
      if (!previous) return false;
      set({
        config: previous.config,
        selectedStripId: previous.selectedStripId,
        undoStack: undoStack.slice(0, -1),
        stripActionWarning: undefined,
      });
      return true;
    },

    setProjectMeta: (key, value) =>
      set(({ config }) => ({
        config: touchProject({ ...config, [key]: key === 'drawingComment' ? clampDrawingComment(value) : value }),
      })),

    setCarpetCount: (carpetCount) =>
      set(({ config }) => ({
        config: touchProject({ ...config, carpetCount: clampCarpetCount(carpetCount) }),
      })),
  });
