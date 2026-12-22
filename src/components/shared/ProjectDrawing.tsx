import type { CalculatedProject } from '../../domain/projects';
import { DrawingSheet } from '../../renderers/DrawingSheet';
import { OptimaDrawingSheet } from '../../renderers/optima/OptimaDrawingSheet';

type Props = {
  project: CalculatedProject;
  /** Скрыть производственные пояснения о подгонке — для покупателя. */
  hideFitNotes: boolean;
  forExport?: boolean;
};

/** Чертёж открытого проекта: на вкладке «Чертёж» и на скрытом листе для экспорта. */
export const ProjectDrawing = ({ project, hideFitNotes, forExport = false }: Props) =>
  project.kind === 'optimaPro' ? (
    <OptimaDrawingSheet config={project.config} calculation={project.calculation} forExport={forExport} />
  ) : (
    <DrawingSheet
      config={project.config}
      calculation={project.calculation}
      forExport={forExport}
      hideFitNotes={hideFitNotes}
    />
  );
