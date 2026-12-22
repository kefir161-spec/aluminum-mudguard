import { useEffect, useRef, useState } from 'react';
import { CalculationPanel, CalculationSummary } from '../components/manager/CalculationPanel';
import { LayoutActionsPanel } from '../components/manager/LayoutActionsPanel';
import { ManagerTopBar } from '../components/manager/ManagerTopBar';
import { ModulePalette } from '../components/manager/ModulePalette';
import { NewProjectDialog } from '../components/manager/NewProjectDialog';
import { OptimaCalculationPanel, OptimaCalculationSummary } from '../components/manager/OptimaCalculationPanel';
import { OptimaPalette } from '../components/manager/OptimaPalette';
import { OptimaPropertiesPanel } from '../components/manager/OptimaPropertiesPanel';
import { OptimaSpecPanel } from '../components/manager/OptimaSpecPanel';
import { PresetPanel } from '../components/manager/PresetPanel';
import { ProjectStoragePanel } from '../components/manager/ProjectStoragePanel';
import { PropertiesPanel } from '../components/manager/PropertiesPanel';
import { SpecPanel } from '../components/manager/SpecPanel';
import { ConstructorView } from '../components/shared/ConstructorView';
import { OptimaConstructorView } from '../components/shared/OptimaConstructorView';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Drawer } from '../components/ui/Drawer';
import { useToast } from '../components/ui/useToast';
import { DEFAULT_PROJECT_NAME } from '../domain/constants';
import { getLayoutPreset } from '../domain/presets';
import type { ProductKind, ProfileGrade } from '../domain/types';
import { validateConfigWithCalculation } from '../domain/validation';
import { useConfiguratorStore } from '../store/configuratorStore';
import { AppShell } from './AppShell';
import { useAppShell } from './useAppShell';
import { useEditorSession } from './useEditorSession';
import { useSaveStatus } from './useSaveStatus';

const COMPACT_LAYOUT_QUERY = '(max-width: 1023px)';

/** Полная версия для менеджера (`/`): ручная сборка, спецификация, проекты, сравнение вариантов. */
export const ManagerApp = () => {
  const store = useConfiguratorStore();
  const { project, drawingExport, switchKind } = useEditorSession();
  const { isDirty, syncSaveStatus } = useSaveStatus();
  const shell = useAppShell();
  const { showToast } = useToast();
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isClearOpen, setIsClearOpen] = useState(false);
  const [isManagerBonusOpen, setIsManagerBonusOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<ProfileGrade>('standard');

  const isOptima = project.kind === 'optimaPro';
  const managerBonusEligible = project.kind === 'optimaPro' && project.calculation.managerBonusEligible;
  const wasManagerBonusEligibleRef = useRef(false);
  useEffect(() => {
    if (managerBonusEligible && !wasManagerBonusEligibleRef.current) setIsManagerBonusOpen(true);
    wasManagerBonusEligibleRef.current = managerBonusEligible;
  }, [managerBonusEligible]);

  const handleKind = (kind: ProductKind) => {
    if (kind === project.kind) return;
    switchKind(kind);
    syncSaveStatus();
  };

  const handleNewProject = (projectName: string) => {
    store.newProject(projectName);
    syncSaveStatus({ asSaved: true });
    setIsNewProjectOpen(false);
    showToast(`Проект «${projectName}» создан`, 'success');
  };

  const handleSave = () => {
    store.saveCurrentProject();
    syncSaveStatus();
    showToast(`Проект «${project.config.projectName.trim() || 'Без названия'}» сохранён`, 'success');
  };

  const handleLoadProject = (projectId: string) => {
    store.loadProject(projectId);
    syncSaveStatus();
    setIsProjectsOpen(false);
    showToast('Проект загружен', 'success');
  };

  const handleClear = () => {
    if (isOptima) store.clearOptimaPaint();
    else store.clearAllStrips();
    setIsClearOpen(false);
    showToast(isOptima ? 'Покраска сброшена' : 'Полотно очищено', 'neutral');
  };

  const handleStripClick = (stripId: string) => {
    store.selectStrip(stripId);
    if (window.matchMedia(COMPACT_LAYOUT_QUERY).matches) shell.openMobileSheet('params');
  };

  const orderMetaHandlers = {
    onCarpetCount: store.setCarpetCount,
    onClientName: (value: string) => store.setProjectMeta('clientName', value),
    onManagerName: (value: string) => store.setProjectMeta('managerName', value),
    onDrawingComment: (value: string) => store.setProjectMeta('drawingComment', value),
  };

  const renderPanels = () => {
    if (project.kind === 'optimaPro') {
      const { config, calculation } = project;
      return {
        palette: (
          <OptimaPalette
            config={config}
            onBrushColor={store.setOptimaBrushColor}
            onBaseColor={store.setOptimaBaseColor}
            onKantColor={store.setOptimaKantColor}
            onModuleLayout={store.setOptimaModuleLayout}
            onPreset={store.applyOptimaKitPreset}
            onClearPaint={() => setIsClearOpen(true)}
          />
        ),
        canvas: <OptimaConstructorView config={config} onPaintCell={store.paintOptimaModule} />,
        properties: (
          <OptimaPropertiesPanel
            config={config}
            onSizeMm={store.setOptimaSizeMm}
            onHasKant={store.setOptimaHasKant}
            {...orderMetaHandlers}
          />
        ),
        spec: <OptimaSpecPanel config={config} calculation={calculation} />,
        calculation: <OptimaCalculationPanel calculation={calculation} />,
        summary: (
          <OptimaCalculationSummary
            calculation={calculation}
            compact
            onExpandDetails={() => shell.openMobileSheet('calc')}
          />
        ),
      };
    }

    const { config, calculation } = project;
    const warnings = validateConfigWithCalculation(config, calculation);
    const gradeProps = { selectedGrade, onGradeChange: setSelectedGrade };
    return {
      palette: (
        <>
          <ModulePalette
            onAdd={store.addStrip}
            warning={store.stripActionWarning}
            presets={<PresetPanel onApply={(presetId) => store.applyPreset(getLayoutPreset(presetId))} />}
          />
          <LayoutActionsPanel
            config={config}
            onAutoFill={store.autoFillRemainder}
            onRequestClearAll={() => setIsClearOpen(true)}
          />
        </>
      ),
      canvas: (
        <ConstructorView
          config={config}
          selectedStripId={store.selectedStripId}
          onStripClick={handleStripClick}
          onStripRemove={store.removeStrip}
          onOpenHelp={shell.openHelp}
        />
      ),
      properties: (
        <PropertiesPanel
          config={config}
          cableLayout={calculation.cableLayout}
          selectedStrip={config.strips.find((strip) => strip.id === store.selectedStripId)}
          onDimensions={store.setDimensions}
          onCableLayout={store.setCableLayout}
          onFitToOrderSize={store.setFitToOrderSize}
          onNarrowWidthDiscount={store.setNarrowWidthDiscountEnabled}
          onOuterKant={store.setHasOuterKant}
          onStripType={store.setSelectedStripType}
          onSelectStripId={store.selectStrip}
          {...orderMetaHandlers}
        />
      ),
      spec: <SpecPanel config={config} calculation={calculation} />,
      calculation: (
        <CalculationPanel
          calculation={calculation}
          warnings={warnings}
          onOpenHelp={shell.openHelp}
          {...gradeProps}
        />
      ),
      summary: (
        <CalculationSummary
          calculation={calculation}
          compact
          showStatusBadge={!warnings[0]}
          footerNote={warnings[0]}
          onOpenHelp={shell.openHelp}
          onExpandDetails={() => shell.openMobileSheet('calc')}
          {...gradeProps}
        />
      ),
    };
  };
  const panels = renderPanels();

  return (
    <AppShell
      mode="manager"
      project={project}
      shell={shell}
      tabs={['constructor', 'drawing', 'spec']}
      topBar={
        <ManagerTopBar
          projectName={project.config.projectName}
          productKind={project.kind}
          onProductKind={handleKind}
          onProjectName={(value) => store.setProjectMeta('projectName', value)}
          onOpenProjects={() => setIsProjectsOpen(true)}
          onOpenHelp={shell.openHelp}
          onNewProject={() => setIsNewProjectOpen(true)}
          onSave={handleSave}
          onExport={drawingExport.runExport}
          isExporting={drawingExport.isExporting}
          status={drawingExport.status}
          isDirty={isDirty}
        />
      }
      leftPanel={{
        title: isOptima ? 'Optima Pro' : 'Профили',
        toggleText: isOptima ? 'Optima' : 'Профили',
        toggleLabel: isOptima ? 'Открыть панель Optima Pro' : 'Открыть панель профилей',
        mobileText: isOptima ? 'Optima' : 'Профили',
        content: panels.palette,
      }}
      constructorTab={panels.canvas}
      specTab={panels.spec}
      rightPanel={
        <>
          {panels.properties}
          <div className="right-panel__calc">{panels.calculation}</div>
        </>
      }
      paramsSheet={panels.properties}
      calcSheet={panels.calculation}
      stickySummary={panels.summary}
      overlays={
        <>
          <Drawer open={isProjectsOpen} onClose={() => setIsProjectsOpen(false)} title="Проекты" side="right">
            <ProjectStoragePanel
              projects={store.projects}
              currentProjectId={project.config.id}
              currentKind={project.kind}
              onLoad={handleLoadProject}
              onDelete={store.deleteProject}
              onLoadDemo={store.loadDemoProjects}
              onSaveAsVariant={store.saveAsVariant}
            />
          </Drawer>
          {isNewProjectOpen && (
            <NewProjectDialog
              defaultName={DEFAULT_PROJECT_NAME[project.kind]}
              onConfirm={handleNewProject}
              onCancel={() => setIsNewProjectOpen(false)}
            />
          )}
          <ConfirmDialog
            open={isClearOpen}
            title={isOptima ? 'Сбросить покраску?' : 'Очистить полотно?'}
            message={
              isOptima
                ? 'Цвета ячеек будут сброшены к базовому. Отменить нельзя.'
                : 'Полотно будет очищено. Отменить это действие нельзя.'
            }
            confirmLabel={isOptima ? 'Сбросить' : 'Очистить'}
            variant="danger"
            onConfirm={handleClear}
            onCancel={() => setIsClearOpen(false)}
          />
          <ConfirmDialog
            open={isManagerBonusOpen}
            title="Дополнительная скидка"
            message="Поздравляем, у вас дополнительная скидка. Уточняйте у менеджера."
            confirmLabel="Понятно"
            cancelLabel="Закрыть"
            onConfirm={() => setIsManagerBonusOpen(false)}
            onCancel={() => setIsManagerBonusOpen(false)}
          />
        </>
      }
    />
  );
};
