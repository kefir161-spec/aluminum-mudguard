import { ChevronDown, CircleHelp, Download, FileText, Image, Layers3 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ProductKind } from '../../domain/types';
import type { DrawingFormat } from '../../export/drawingExport';
import type { ExportStatus } from '../../hooks/useDrawingExport';
import { Button } from '../ui/Button';
import { DropdownMenu, DropdownMenuItem } from '../ui/DropdownMenu';

export type TopBarProps = {
  productKind: ProductKind;
  onProductKind: (kind: ProductKind) => void;
  onOpenHelp: () => void;
  onExport: (format: DrawingFormat) => void;
  isExporting: boolean;
  status?: ExportStatus;
};

type Slots = {
  /** Название и состояние проекта — рядом с переключателем изделия. */
  projectInfo?: ReactNode;
  /** Кнопки между «Как работать» и «Экспорт». */
  actions?: ReactNode;
  /** Главная кнопка узкого экрана. */
  compactAction: ReactNode;
  /** Дополнительные пункты меню узкого экрана. */
  compactMenuItems?: ReactNode;
};

const PRODUCT_MODES: { kind: ProductKind; label: string; shortLabel: string }[] = [
  { kind: 'aluminum', label: 'Алюминиевый ковёр', shortLabel: 'Алюм.' },
  { kind: 'optimaPro', label: 'Модульный ковёр Optima Pro', shortLabel: 'Optima' },
];

export const TopBar = ({
  productKind,
  onProductKind,
  onOpenHelp,
  onExport,
  isExporting,
  status,
  projectInfo,
  actions,
  compactAction,
  compactMenuItems,
}: TopBarProps & Slots) => (
  <header className="topbar">
    <div className="topbar__brand">
      <div className="topbar__logo" aria-hidden>
        <Layers3 size={18} />
      </div>
      <h1 className="topbar__app-name">Конфигуратор грязезащиты</h1>
    </div>

    <div className="topbar__mode" role="group" aria-label="Режим изделия">
      {PRODUCT_MODES.map(({ kind, label, shortLabel }) => (
        <button
          key={kind}
          type="button"
          className={`topbar__mode-btn${productKind === kind ? ' topbar__mode-btn--active' : ''}`}
          onClick={() => onProductKind(kind)}
          disabled={isExporting}
          aria-pressed={productKind === kind}
          title={label}
        >
          <span className="topbar__mode-btn-label topbar__mode-btn-label--full">{label}</span>
          <span className="topbar__mode-btn-label topbar__mode-btn-label--short">{shortLabel}</span>
        </button>
      ))}
    </div>

    {projectInfo}

    {status && (
      <p className={`topbar__message topbar__message--${status.tone}`} role="status">
        {status.text}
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
      {actions}
      <DropdownMenu
        trigger={
          <Button variant="secondary" disabled={isExporting} className="topbar__btn-export">
            <Download size={16} aria-hidden />
            <span>{isExporting ? 'Экспорт…' : 'Экспорт'}</span>
            <ChevronDown size={14} aria-hidden />
          </Button>
        }
      >
        <DropdownMenuItem onClick={() => onExport('pdf')}>
          <FileText size={16} aria-hidden />
          PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onExport('png')}>
          <Image size={16} aria-hidden />
          PNG
        </DropdownMenuItem>
      </DropdownMenu>
    </div>

    <div className="topbar__actions-compact">
      {compactAction}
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
        {compactMenuItems}
        <DropdownMenuItem onClick={() => onExport('pdf')}>
          <FileText size={16} aria-hidden />
          Экспорт PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onExport('png')}>
          <Image size={16} aria-hidden />
          Экспорт PNG
        </DropdownMenuItem>
      </DropdownMenu>
    </div>
  </header>
);
