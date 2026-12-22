import {
  Download,
  FilePlus,
  FileText,
  FolderOpen,
  CircleHelp,
  Image,
  Layers3,
  Save,
  ChevronDown,
} from 'lucide-react';
import type { ProductKind } from '../domain/types';
import { Button } from './ui/Button';
import { DropdownMenu, DropdownMenuItem } from './ui/DropdownMenu';
import { SaveStatusIndicator } from './SaveStatusIndicator';

export type TopBarStatus = {
  text: string;
  tone?: 'success' | 'error';
};

type Props = {
  projectName: string;
  productKind: ProductKind;
  onProductKind: (kind: ProductKind) => void;
  onProjectName: (value: string) => void;
  onOpenProjects: () => void;
  onOpenHelp: () => void;
  onNewProject: () => void;
  onSave: () => void;
  onExportPdf: () => void;
  onExportPng: () => void;
  isExporting?: boolean;
  statusMessage?: TopBarStatus;
  isDirty?: boolean;
  buyer?: boolean;
  canSendQuote?: boolean;
  onSendQuote?: () => void;
};

export const TopBar = ({
  projectName,
  productKind,
  onProductKind,
  onProjectName,
  onOpenProjects,
  onOpenHelp,
  onNewProject,
  onSave,
  onExportPdf,
  onExportPng,
  isExporting = false,
  statusMessage,
  isDirty = false,
  buyer = false,
  canSendQuote = true,
  onSendQuote,
}: Props) => {
  const projectTitle = projectName.trim() || 'Название проекта';

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <div className="topbar__logo" aria-hidden>
          <Layers3 size={18} />
        </div>
        <h1 className="topbar__app-name">Конфигуратор грязезащиты</h1>
      </div>

      <div className="topbar__mode" role="group" aria-label="Режим изделия">
        {(['aluminum', 'optimaPro'] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            className={`topbar__mode-btn${productKind === kind ? ' topbar__mode-btn--active' : ''}`}
            onClick={() => onProductKind(kind)}
            disabled={isExporting}
            aria-pressed={productKind === kind}
            title={kind === 'aluminum' ? 'Алюминиевый ковёр' : 'Модульный ковёр Optima Pro'}
          >
            {kind === 'aluminum' ? (
              <>
                <span className="topbar__mode-btn-label topbar__mode-btn-label--full">Алюминиевый ковёр</span>
                <span className="topbar__mode-btn-label topbar__mode-btn-label--short">Алюм.</span>
              </>
            ) : (
              <>
                <span className="topbar__mode-btn-label topbar__mode-btn-label--full">Модульный ковёр Optima Pro</span>
                <span className="topbar__mode-btn-label topbar__mode-btn-label--short">Optima</span>
              </>
            )}
          </button>
        ))}
      </div>

      {!buyer && (
        <input
          className="topbar__project-input"
          value={projectName}
          size={Math.min(36, Math.max(14, (projectName || 'Название проекта').length + 2))}
          onChange={(event) => onProjectName(event.target.value)}
          aria-label="Название проекта"
          placeholder="Название проекта"
          title={projectTitle}
        />
      )}

      {!buyer && <SaveStatusIndicator isDirty={isDirty} />}

      {statusMessage && (
        <p className={`topbar__message topbar__message--${statusMessage.tone ?? 'success'}`} role="status">
          {statusMessage.text}
        </p>
      )}

      <div className="topbar__actions">
        <Button
          variant="secondary"
          onClick={onOpenHelp}
          disabled={isExporting}
          className="topbar__btn-help"
          aria-label="Как работать с программой"
        >
          <CircleHelp size={16} aria-hidden />
          <span>Как работать</span>
        </Button>
        {!buyer && (
          <Button variant="secondary" onClick={onOpenProjects} disabled={isExporting} className="topbar__btn-projects">
            <FolderOpen size={16} aria-hidden />
            <span>Проекты</span>
          </Button>
        )}
        {!buyer && (
          <Button
            variant="secondary"
            onClick={onNewProject}
            disabled={isExporting}
            className="topbar__btn-new"
          >
            <FilePlus size={16} aria-hidden />
            <span>Новый</span>
          </Button>
        )}
        {!buyer && (
          <Button variant="primary" onClick={onSave} disabled={isExporting} loading={isExporting} className="topbar__btn-save">
            <Save size={16} aria-hidden />
            <span>Сохранить</span>
          </Button>
        )}
        <DropdownMenu
          trigger={
            <Button variant="secondary" disabled={isExporting} className="topbar__btn-export">
              <Download size={16} aria-hidden />
              <span>{isExporting ? 'Экспорт…' : 'Экспорт'}</span>
              <ChevronDown size={14} aria-hidden />
            </Button>
          }
        >
          <DropdownMenuItem
            onClick={() => {
              onExportPdf();
            }}
          >
            <FileText size={16} aria-hidden />
            PDF
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              onExportPng();
            }}
          >
            <Image size={16} aria-hidden />
            PNG
          </DropdownMenuItem>
        </DropdownMenu>
      </div>

      <div className="topbar__actions-compact">
        {buyer ? (
          <Button variant="primary" onClick={onSendQuote} disabled={isExporting || !canSendQuote} size="sm">
            Контакты
          </Button>
        ) : (
          <Button variant="primary" onClick={onSave} disabled={isExporting} size="sm">
            <Save size={16} aria-hidden />
          </Button>
        )}
        <DropdownMenu
          trigger={
            <Button variant="secondary" size="sm" disabled={isExporting}>
              <span>Меню</span>
              <ChevronDown size={14} aria-hidden />
            </Button>
          }
        >
          <DropdownMenuItem onClick={onOpenHelp}>
            <CircleHelp size={16} aria-hidden />
            Как работать
          </DropdownMenuItem>
          {!buyer && (
            <DropdownMenuItem onClick={onOpenProjects}>
              <FolderOpen size={16} aria-hidden />
              Проекты
            </DropdownMenuItem>
          )}
          {!buyer && (
            <DropdownMenuItem onClick={onNewProject}>
              <FilePlus size={16} aria-hidden />
              Новый проект
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={onExportPdf}>
            <FileText size={16} aria-hidden />
            Экспорт PDF
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onExportPng}>
            <Image size={16} aria-hidden />
            Экспорт PNG
          </DropdownMenuItem>
        </DropdownMenu>
      </div>
    </header>
  );
};
