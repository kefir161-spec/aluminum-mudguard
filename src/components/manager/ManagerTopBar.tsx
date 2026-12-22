import { FilePlus, FolderOpen, Save } from 'lucide-react';
import { TopBar, type TopBarProps } from '../shared/TopBar';
import { Button } from '../ui/Button';
import { DropdownMenuItem } from '../ui/DropdownMenu';
import { StatusBadge } from '../ui/StatusBadge';

const NAME_PLACEHOLDER = 'Название проекта';

type Props = TopBarProps & {
  projectName: string;
  isDirty: boolean;
  onProjectName: (value: string) => void;
  onOpenProjects: () => void;
  onNewProject: () => void;
  onSave: () => void;
};

/** Шапка менеджера: к общей добавляются название проекта, список проектов и сохранение. */
export const ManagerTopBar = ({
  projectName,
  isDirty,
  onProjectName,
  onOpenProjects,
  onNewProject,
  onSave,
  ...topBarProps
}: Props) => {
  const { isExporting } = topBarProps;

  return (
    <TopBar
      {...topBarProps}
      projectInfo={
        <>
          <input
            className="topbar__project-input"
            value={projectName}
            size={Math.min(36, Math.max(14, (projectName || NAME_PLACEHOLDER).length + 2))}
            onChange={(event) => onProjectName(event.target.value)}
            aria-label={NAME_PLACEHOLDER}
            placeholder={NAME_PLACEHOLDER}
            title={projectName.trim() || NAME_PLACEHOLDER}
          />
          <div className="app-save-status" aria-live="polite">
            <StatusBadge tone={isDirty ? 'warning' : 'success'}>
              {isDirty ? 'Есть изменения' : 'Сохранено'}
            </StatusBadge>
          </div>
        </>
      }
      actions={
        <>
          <Button variant="secondary" onClick={onOpenProjects} disabled={isExporting} className="topbar__btn-projects">
            <FolderOpen size={16} aria-hidden />
            <span>Проекты</span>
          </Button>
          <Button variant="secondary" onClick={onNewProject} disabled={isExporting} className="topbar__btn-new">
            <FilePlus size={16} aria-hidden />
            <span>Новый</span>
          </Button>
          <Button
            variant="primary"
            onClick={onSave}
            disabled={isExporting}
            loading={isExporting}
            className="topbar__btn-save"
          >
            <Save size={16} aria-hidden />
            <span>Сохранить</span>
          </Button>
        </>
      }
      compactAction={
        <Button variant="primary" onClick={onSave} disabled={isExporting} size="sm">
          <Save size={16} aria-hidden />
        </Button>
      }
      compactMenuItems={
        <>
          <DropdownMenuItem onClick={onOpenProjects}>
            <FolderOpen size={16} aria-hidden />
            Проекты
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onNewProject}>
            <FilePlus size={16} aria-hidden />
            Новый проект
          </DropdownMenuItem>
        </>
      }
    />
  );
};
