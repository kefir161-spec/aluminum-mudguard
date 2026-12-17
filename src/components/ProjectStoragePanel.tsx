import { FolderOpen, GitCompareArrows, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEMO_PROJECT_IDS } from '../data/demoProjects';
import {
  buildVariantSnapshot,
  findCompareVariant,
  formatPriceRub,
} from '../domain/projectVariants';
import type { AnyProjectConfig, ProductKind } from '../domain/types';
import { getProjectKind } from '../domain/types';
import { VariantComparePanel } from './VariantComparePanel';
import { Button } from './ui/Button';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { useToast } from './ui/useToast';

type Props = {
  projects: AnyProjectConfig[];
  currentProjectId: string;
  currentKind: ProductKind;
  onLoad: (projectId: string) => void;
  onDelete: (projectId: string) => void;
  onLoadDemo: () => void;
  onSaveAsVariant: (slot: 'A' | 'B') => void;
};

const hasAllDemoProjects = (projects: AnyProjectConfig[]): boolean => {
  const demoIds = Object.values(DEMO_PROJECT_IDS);
  const demoNames = [
    'Входная группа ТЦ — Резина–Ворс',
    'Офис — Ворс–Скребок–Резина',
    'Интенсивный вход — Резина–Щетка–Скребок',
  ];
  return (
    demoIds.every((id) => projects.some((project) => project.id === id)) &&
    projects.filter((project) => demoNames.includes(project.projectName)).length === demoIds.length
  );
};

export const ProjectStoragePanel = ({
  projects,
  currentProjectId,
  currentKind,
  onLoad,
  onDelete,
  onLoadDemo,
  onSaveAsVariant,
}: Props) => {
  const { showToast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState<AnyProjectConfig | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const variantA = useMemo(
    () => findCompareVariant(projects, currentKind, 'A'),
    [projects, currentKind],
  );
  const variantB = useMemo(
    () => findCompareVariant(projects, currentKind, 'B'),
    [projects, currentKind],
  );
  const variantAPrice = useMemo(
    () => (variantA ? formatPriceRub(buildVariantSnapshot(variantA).price) : null),
    [variantA],
  );
  const variantBPrice = useMemo(
    () => (variantB ? formatPriceRub(buildVariantSnapshot(variantB).price) : null),
    [variantB],
  );

  const confirmDelete = () => {
    if (deleteTarget) {
      onDelete(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const handleLoadDemo = () => {
    if (hasAllDemoProjects(projects)) {
      showToast('Типовые проекты уже загружены', 'neutral');
      return;
    }
    onLoadDemo();
    showToast('Типовые проекты добавлены', 'success');
  };

  const handleLoadSavedProject = () => {
    showToast('Загрузка сохранённого проекта из файла — в разработке', 'neutral');
  };

  const handleSaveVariant = (slot: 'A' | 'B') => {
    onSaveAsVariant(slot);
    showToast(`Сохранён вариант ${slot}`, 'success');
  };

  if (isCompareOpen && variantA && variantB) {
    return (
      <VariantComparePanel
        variantA={variantA}
        variantB={variantB}
        onOpen={(projectId) => {
          onLoad(projectId);
          setIsCompareOpen(false);
        }}
        onClose={() => setIsCompareOpen(false)}
      />
    );
  }

  return (
    <>
      <div className="project-storage">
        <div className="project-storage__actions">
          <Button variant="secondary" fullWidth onClick={handleLoadDemo}>
            <Upload size={16} aria-hidden />
            Загрузить типовые проекты
          </Button>
          <Button variant="secondary" fullWidth onClick={handleLoadSavedProject}>
            <FolderOpen size={16} aria-hidden />
            Загрузить сохранённый проект
          </Button>
        </div>

        <div className="project-storage__variants">
          <p className="ui-field-label">Сравнение вариантов</p>
          <div className="project-storage__variant-row">
            <Button variant="secondary" size="sm" onClick={() => handleSaveVariant('A')}>
              Сохранить как A
            </Button>
            <Button variant="secondary" size="sm" onClick={() => handleSaveVariant('B')}>
              Сохранить как B
            </Button>
          </div>
          <Button
            variant="primary"
            size="sm"
            fullWidth
            disabled={!variantA || !variantB}
            onClick={() => setIsCompareOpen(true)}
          >
            <GitCompareArrows size={16} aria-hidden />
            Сравнить A и B
          </Button>
          <p className="field-hint project-storage__variant-status">
            <span>
              {variantA
                ? `A · ${variantAPrice}`
                : 'A · не сохранён'}
            </span>
            <span>
              {variantB
                ? `B · ${variantBPrice}`
                : 'B · не сохранён'}
            </span>
          </p>
        </div>

        <div className="project-list">
          {projects.length === 0 && <p className="field-hint">Пока нет сохранённых проектов.</p>}
          {projects.map((project) => (
            <div
              key={project.id}
              className={`project-card${project.id === currentProjectId ? ' project-card--active' : ''}`}
            >
              <div className="project-card__info">
                <strong className="project-card__name">{project.projectName}</strong>
                <span className="field-hint">
                  {getProjectKind(project) === 'optimaPro' ? 'Optima Pro · ' : 'Алюминий · '}
                  {project.compareVariant ? `вариант ${project.compareVariant} · ` : ''}
                  {new Date(project.updatedAt).toLocaleString('ru-RU')}
                </span>
              </div>
              <div className="project-card__actions">
                <Button variant="primary" size="sm" onClick={() => onLoad(project.id)}>
                  Открыть
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(project)}>
                  Удалить
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить проект?"
        message={
          deleteTarget
            ? `Проект «${deleteTarget.projectName}» будет удалён без возможности восстановления.`
            : ''
        }
        confirmLabel="Удалить"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
};
