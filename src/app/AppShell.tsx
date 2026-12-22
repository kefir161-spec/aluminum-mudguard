import { Calculator, Layers3, Settings2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { HelpGuide } from '../components/shared/HelpGuide';
import { ProjectDrawing } from '../components/shared/ProjectDrawing';
import { Tabs } from '../components/shared/Tabs';
import { BottomSheet } from '../components/ui/BottomSheet';
import { Drawer } from '../components/ui/Drawer';
import type { CalculatedProject } from '../domain/projects';
import { useConfiguratorStore } from '../store/configuratorStore';
import type { ViewTab } from '../store/types';
import type { AppShellState, MobileSheet } from './useAppShell';

type LeftPanel = {
  /** Заголовок выдвижной панели на узких экранах. */
  title: string;
  /** Подпись кнопки, открывающей панель, и её полное описание. */
  toggleText: string;
  toggleLabel: string;
  /** Подпись в нижней мобильной навигации. */
  mobileText: string;
  content: ReactNode;
};

type Props = {
  mode: 'manager' | 'buyer';
  project: CalculatedProject;
  shell: AppShellState;
  tabs: ViewTab[];
  topBar: ReactNode;
  leftPanel: LeftPanel;
  /** Содержимое вкладок, кроме чертежа: он общий для обеих версий. */
  constructorTab: ReactNode;
  specTab?: ReactNode;
  rightPanel: ReactNode;
  paramsSheet: ReactNode;
  calcSheet: ReactNode;
  stickySummary: ReactNode;
  /** Диалоги и панели конкретной версии. */
  overlays: ReactNode;
};

/** Каркас экрана: шапка, три колонки, мобильная навигация. Что показать внутри, решает версия приложения. */
export const AppShell = ({
  mode,
  project,
  shell,
  tabs,
  topBar,
  leftPanel,
  constructorTab,
  specTab,
  rightPanel,
  paramsSheet,
  calcSheet,
  stickySummary,
  overlays,
}: Props) => {
  const activeTab = useConfiguratorStore((state) => state.activeTab);
  const setActiveTab = useConfiguratorStore((state) => state.setActiveTab);
  const [isLeftDrawerOpen, setIsLeftDrawerOpen] = useState(false);
  const isBuyer = mode === 'buyer';
  const isOptima = project.kind === 'optimaPro';

  const mobileNavItems: { sheet: MobileSheet; label: string; icon: typeof Layers3 }[] = [
    { sheet: 'profiles', label: leftPanel.mobileText, icon: Layers3 },
    { sheet: 'params', label: 'Параметры', icon: Settings2 },
    { sheet: 'calc', label: 'Итог', icon: Calculator },
  ];

  return (
    <div className={`app-root${isBuyer ? ' app-root--buyer' : ''}`}>
      {topBar}

      <div className="app-workspace">
        <aside className="left-panel" aria-label={isOptima ? 'Optima Pro' : 'Профили и шаблоны'}>
          {leftPanel.content}
        </aside>

        <button
          type="button"
          className="left-panel-toggle"
          onClick={() => setIsLeftDrawerOpen(true)}
          aria-label={leftPanel.toggleLabel}
        >
          <Layers3 size={18} aria-hidden />
          <span>{leftPanel.toggleText}</span>
        </button>

        <main className="center-panel">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          <section
            key={activeTab}
            className={`canvas-area${activeTab === 'drawing' ? ' canvas-area--drawing' : ''}`}
            id="canvas-area-export"
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === 'constructor' && constructorTab}
            {activeTab === 'drawing' && (
              <div className="drawing-desk">
                <ProjectDrawing project={project} hideFitNotes={isBuyer} />
              </div>
            )}
            {activeTab === 'spec' && specTab}
          </section>
        </main>

        <aside className="right-panel" aria-label="Параметры и расчёт">
          {rightPanel}
        </aside>
      </div>

      <div className="mobile-sticky-summary">{stickySummary}</div>

      <div className="mobile-bottom-bar" role="navigation" aria-label="Мобильная навигация">
        {mobileNavItems.map(({ sheet, label, icon: Icon }) => (
          <button
            key={sheet}
            type="button"
            className={`mobile-bottom-bar__item${shell.mobileSheet === sheet ? ' mobile-bottom-bar__item--active' : ''}`}
            onClick={() => shell.toggleMobileSheet(sheet)}
          >
            <Icon size={20} aria-hidden />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <Drawer
        open={shell.isHelpOpen}
        onClose={shell.closeHelp}
        title={isOptima ? 'Как работать · Модульный ковёр Optima Pro' : 'Как работать · Алюминиевый ковёр'}
        side="right"
      >
        <HelpGuide productKind={project.kind} buyer={isBuyer} />
      </Drawer>

      <Drawer
        open={isLeftDrawerOpen}
        onClose={() => setIsLeftDrawerOpen(false)}
        title={leftPanel.title}
        side="left"
      >
        {leftPanel.content}
      </Drawer>

      <BottomSheet
        open={shell.mobileSheet === 'profiles'}
        onClose={shell.closeMobileSheet}
        title={leftPanel.title}
      >
        {leftPanel.content}
      </BottomSheet>

      <BottomSheet open={shell.mobileSheet === 'params'} onClose={shell.closeMobileSheet} title="Параметры">
        {paramsSheet}
      </BottomSheet>

      <BottomSheet open={shell.mobileSheet === 'calc'} onClose={shell.closeMobileSheet} title="Расчёт и итог">
        {calcSheet}
      </BottomSheet>

      {overlays}

      {/* Лист в натуральном размере за пределами экрана: с него снимается PDF и PNG. */}
      <div className="export-capture-root" aria-hidden="true">
        <ProjectDrawing project={project} hideFitNotes={isBuyer} forExport />
      </div>
    </div>
  );
};
