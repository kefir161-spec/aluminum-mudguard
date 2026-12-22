import { useMemo } from 'react';
import { useToast } from '../components/ui/useToast';
import { calculateProject } from '../domain/projects';
import type { ProductKind } from '../domain/types';
import { useDrawingExport } from '../hooks/useDrawingExport';
import { useUndoHotkey } from '../hooks/useUndoHotkey';
import { useConfiguratorStore } from '../store/configuratorStore';

/** Общее поведение обеих версий: расчёт, экспорт чертежа, отмена и переключение изделия. */
export const useEditorSession = () => {
  const config = useConfiguratorStore((state) => state.config);
  const switchProductKind = useConfiguratorStore((state) => state.switchProductKind);
  const { showToast } = useToast();
  const project = useMemo(() => calculateProject(config), [config]);
  const drawingExport = useDrawingExport(config);
  useUndoHotkey();

  const switchKind = (kind: ProductKind) => {
    if (kind === project.kind) return;
    switchProductKind(kind);
    showToast(
      kind === 'optimaPro' ? 'Режим «Модульный ковёр Optima Pro»' : 'Режим «Алюминиевый ковёр»',
      'neutral',
    );
  };

  return { project, drawingExport, switchKind };
};
