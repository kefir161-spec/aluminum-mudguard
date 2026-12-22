import { useState } from 'react';
import { useConfiguratorStore } from '../store/configuratorStore';

/** Отличается ли открытый проект от последней сохранённой версии. */
export const useSaveStatus = () => {
  const updatedAt = useConfiguratorStore((state) => state.config.updatedAt);
  const [savedUpdatedAt, setSavedUpdatedAt] = useState<string | undefined>(updatedAt);

  /**
   * Вызывать после смены открытого проекта. `asSaved` — для нового пустого проекта:
   * его ещё нет в списке, но и терять в нём нечего.
   */
  const syncSaveStatus = ({ asSaved = false } = {}): void => {
    const { config, projects } = useConfiguratorStore.getState();
    const isSaved = asSaved || projects.some(({ id, updatedAt: saved }) => id === config.id && saved === config.updatedAt);
    setSavedUpdatedAt(isSaved ? config.updatedAt : undefined);
  };

  return { isDirty: updatedAt !== savedUpdatedAt, syncSaveStatus };
};
