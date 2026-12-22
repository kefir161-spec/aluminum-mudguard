import './App.css';
import '../components/ui/ui.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, Layers3, Settings2 } from 'lucide-react';
import { AppModal } from '../components/AppModal';
import { CalculationPanel, CalculationSummary } from '../components/CalculationPanel';
import { ConstructorView } from '../components/ConstructorView';
import { HelpGuide } from '../components/HelpGuide';
import { LayoutActionsPanel } from '../components/LayoutActionsPanel';
import { ModulePalette } from '../components/ModulePalette';
import { OptimaCalculationPanel, OptimaCalculationSummary } from '../components/optima/OptimaCalculationPanel';
import { OptimaConstructorView } from '../components/optima/OptimaConstructorView';
import { OptimaPalette } from '../components/optima/OptimaPalette';
import { OptimaPropertiesPanel } from '../components/optima/OptimaPropertiesPanel';
import { OptimaSpecPanel } from '../components/optima/OptimaSpecPanel';
import { PresetPanel } from '../components/PresetPanel';
import { ProjectStoragePanel } from '../components/ProjectStoragePanel';
import { PropertiesPanel } from '../components/PropertiesPanel';
import { SpecPanel } from '../components/SpecPanel';
import { Tabs } from '../components/Tabs';
import { TopBar } from '../components/TopBar';
import { BottomSheet } from '../components/ui/BottomSheet';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Drawer } from '../components/ui/Drawer';
import { ToastProvider } from '../components/ui/Toast';
import { useToast } from '../components/ui/useToast';
import { BuyerOptimaPalette } from '../components/buyer/BuyerOptimaPanels';
import { BuyerOrderPanel } from '../components/buyer/BuyerOrderPanel';
import { BuyerPresetPanel } from '../components/buyer/BuyerPresetPanel';
import { SendQuoteDialog } from '../components/buyer/SendQuoteDialog';
import { calculateConfig, formatMoney } from '../domain/calculations';
import { splitDisplayedPrice } from '../domain/priceDisplay';
import { calculateOptima } from '../domain/optima/calculate';
import { layoutPresets } from '../domain/presets';
import type { DimensionSource, ProfileGrade } from '../domain/types';
import { getProjectKind, isAluminumConfig, isOptimaProConfig } from '../domain/types';
import { validateConfigWithCalculation } from '../domain/validation';
import { exportDrawingPdf, exportDrawingPng } from '../export/drawingExport';
import { DrawingSheet } from '../renderers/DrawingSheet';
import { OptimaDrawingSheet } from '../renderers/optima/OptimaDrawingSheet';
import { useConfiguratorStore } from '../store/configuratorStore';
import { resolveUiMode } from './uiMode';

type MobileSheet = 'profiles' | 'params' | 'calc' | null;

function AppContent() {
  const {
    config,
    projects,
    selectedStripId,
    activeTab,
    stripActionWarning,
    setActiveTab,
    switchProductKind,
    setProjectMeta,
    setDimensions,
    addStrip,
    removeStrip,
    selectStrip,
    updateSelectedStrip,
    applyPreset,
    autoFillRemainder,
    clearAllStrips,
    setFitToOrderSize,
    setNarrowWidthDiscountEnabled,
    setHasOuterKant,
    setCarpetCount,
    setCableLayout,
    setOptimaSizeMm,
    setOptimaHasKant,
    setOptimaBaseColor,
    setOptimaBrushColor,
    setOptimaKantColor,
    setOptimaModuleLayout,
    paintOptimaModule,
    applyOptimaKitPreset,
    clearOptimaPaint,
    undoLastChange,
    newProject,
    saveCurrentProject,
    persistDraft,
    saveAsVariant,
    loadProject,
    deleteProject,
    loadDemoProjects,
  } = useConfiguratorStore();

  const { showToast } = useToast();
  const isBuyer = resolveUiMode() === 'buyer';
  const productKind = getProjectKind(config);
  const isOptima = isOptimaProConfig(config);
  const aluminumConfig = isAluminumConfig(config) ? config : null;

  const aluminumCalculation = useMemo(
    () => (aluminumConfig ? calculateConfig(aluminumConfig) : null),
    [aluminumConfig],
  );
  const optimaCalculation = useMemo(
    () => (isOptima ? calculateOptima(config) : null),
    [isOptima, config],
  );
  const warnings = useMemo(
    () =>
      aluminumConfig && aluminumCalculation
        ? validateConfigWithCalculation(aluminumConfig, aluminumCalculation)
        : [],
    [aluminumConfig, aluminumCalculation],
  );
  const selectedStrip = aluminumConfig?.strips.find((strip) => strip.id === selectedStripId);

  const [isExporting, setIsExporting] = useState(false);
  const exportInFlightRef = useRef(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; tone?: 'success' | 'error' }>();
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('Новый проект');
  const [isProjectsDrawerOpen, setIsProjectsDrawerOpen] = useState(false);
  const [isHelpDrawerOpen, setIsHelpDrawerOpen] = useState(false);
  const [isLeftDrawerOpen, setIsLeftDrawerOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>(null);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [optimaBrushOn, setOptimaBrushOn] = useState(false);
  const [isManagerBonusOpen, setIsManagerBonusOpen] = useState(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<ProfileGrade>('standard');
  const [lastSavedUpdatedAt, setLastSavedUpdatedAt] = useState<string | undefined>(config.updatedAt);
  const wasManagerBonusEligibleRef = useRef(false);

  const isDirty = config.updatedAt !== lastSavedUpdatedAt;

  useEffect(() => {
    if (!statusMessage) return undefined;
    const timer = window.setTimeout(() => setStatusMessage(undefined), 4000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isUndo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !event.shiftKey;
      if (!isUndo) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      if (document.querySelector('[aria-modal="true"]')) return;
      if (!undoLastChange()) return;
      event.preventDefault();
      showToast('Отменено', 'neutral');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoLastChange, showToast]);

  const handleStripClick = (stripId: string) => {
    selectStrip(stripId);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      setMobileSheet('params');
    }
  };

  useEffect(() => {
    if (isBuyer) return;
    const eligible = Boolean(optimaCalculation?.managerBonusEligible);
    if (eligible && !wasManagerBonusEligibleRef.current) {
      setIsManagerBonusOpen(true);
    }
    wasManagerBonusEligibleRef.current = eligible;
  }, [isBuyer, optimaCalculation?.managerBonusEligible]);

  useEffect(() => {
    if (!isBuyer) return;
    persistDraft();
  }, [isBuyer, persistDraft, config]);

  useEffect(() => {
    if (isBuyer && activeTab === 'spec') setActiveTab('constructor');
  }, [isBuyer, activeTab, setActiveTab]);

  const handleDimension = (
    key: 'orderWidthMm' | 'orderLengthMm' | 'defaultStripWidthMm' | 'cableEdgeOffsetMm' | 'dimensionSource',
    value: number | DimensionSource,
  ) => setDimensions({ [key]: value });

  const handleNewProject = () => {
    setNewProjectName(isOptima ? 'Новый проект Optima Pro' : 'Новый проект');
    setIsNewProjectModalOpen(true);
  };

  const confirmNewProject = () => {
    const projectName = newProjectName.trim() || (isOptima ? 'Новый проект Optima Pro' : 'Новый проект');
    newProject(projectName);
    const fresh = useConfiguratorStore.getState().config;
    setLastSavedUpdatedAt(fresh.updatedAt);
    setIsNewProjectModalOpen(false);
    showToast(`Проект «${projectName}» создан`, 'success');
  };

  const handleSave = () => {
    saveCurrentProject();
    const saved = useConfiguratorStore.getState().config;
    setLastSavedUpdatedAt(saved.updatedAt);
    const name = config.projectName.trim() || 'Без названия';
    showToast(`Проект «${name}» сохранён`, 'success');
  };

  const handleLoadProject = (projectId: string) => {
    loadProject(projectId);
    const loaded = useConfiguratorStore.getState().config;
    setLastSavedUpdatedAt(loaded.updatedAt);
    setIsProjectsDrawerOpen(false);
    showToast('Проект загружен', 'success');
  };

  const handleClearAll = () => {
    if (isBuyer) {
      newProject(isOptima ? 'Новый проект Optima Pro' : 'Новый проект');
      setOptimaBrushOn(false);
      setIsClearConfirmOpen(false);
      showToast('Настройки сброшены', 'neutral');
      return;
    }
    if (isOptima) {
      clearOptimaPaint();
      setIsClearConfirmOpen(false);
      showToast('Покраска сброшена', 'neutral');
      return;
    }
    clearAllStrips();
    setIsClearConfirmOpen(false);
    showToast('Полотно очищено', 'neutral');
  };

  const handleSwitchKind = (kind: typeof productKind) => {
    if (kind === productKind) return;
    setOptimaBrushOn(false);
    switchProductKind(kind);
    const next = useConfiguratorStore.getState().config;
    const saved = useConfiguratorStore.getState().projects.find((item) => item.id === next.id);
    setLastSavedUpdatedAt(saved?.updatedAt === next.updatedAt ? next.updatedAt : undefined);
    showToast(
      kind === 'optimaPro' ? 'Режим «Модульный ковёр Optima Pro»' : 'Режим «Алюминиевый ковёр»',
      'neutral',
    );
  };

  const runExport = async (format: 'pdf' | 'png') => {
    if (exportInFlightRef.current) return;
    if (aluminumConfig && aluminumConfig.strips.length === 0) {
      const message = 'Добавьте профили перед выгрузкой чертежа.';
      setStatusMessage({ text: message, tone: 'error' });
      showToast(message, 'error');
      return;
    }
    exportInFlightRef.current = true;
    setIsExporting(true);
    setStatusMessage(undefined);
    try {
      if (format === 'pdf') {
        await exportDrawingPdf(config.projectName || 'drawing');
        setStatusMessage({ text: 'PDF сохранён.', tone: 'success' });
        showToast('PDF сохранён', 'success');
      } else {
        await exportDrawingPng(config.projectName || 'drawing');
        setStatusMessage({ text: 'PNG сохранён.', tone: 'success' });
        showToast('PNG сохранён', 'success');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ошибка экспорта.';
      setStatusMessage({ text: message, tone: 'error' });
      showToast(message, 'error');
    } finally {
      exportInFlightRef.current = false;
      setIsExporting(false);
    }
  };

  const renderBuyerOrderPanel = (compact = false) => {
    if (!isBuyer) return null;
    if (isOptima && optimaCalculation) {
      return (
        <BuyerOrderPanel
          kind="optima"
          compact={compact}
          config={config}
          calculation={optimaCalculation}
          onCarpetCount={setCarpetCount}
          onSend={() => setIsQuoteOpen(true)}
        />
      );
    }
    if (aluminumConfig && aluminumCalculation) {
      return (
        <BuyerOrderPanel
          kind="aluminum"
          compact={compact}
          config={aluminumConfig}
          calculation={aluminumCalculation}
          hasFill={aluminumConfig.strips.length > 0}
          onCarpetCount={setCarpetCount}
          onOuterKant={setHasOuterKant}
          onPit={(enabled) => handleDimension('dimensionSource', enabled ? 'pit' : 'carpet')}
          onSend={() => setIsQuoteOpen(true)}
        />
      );
    }
    return null;
  };

  const buyerOrderPanel = renderBuyerOrderPanel();
  const buyerOrderPanelCompact = renderBuyerOrderPanel(true);

  const propertiesPanel = isOptima ? (
    isBuyer ? (
      buyerOrderPanel
    ) : (
      <OptimaPropertiesPanel
        config={config}
        onSizeMm={setOptimaSizeMm}
        onHasKant={setOptimaHasKant}
        onCarpetCount={setCarpetCount}
        onClientName={(value) => setProjectMeta('clientName', value)}
        onManagerName={(value) => setProjectMeta('managerName', value)}
        onDrawingComment={(value) => setProjectMeta('drawingComment', value)}
      />
    )
  ) : aluminumConfig && aluminumCalculation ? (
    isBuyer ? (
      buyerOrderPanel
    ) : (
      <PropertiesPanel
        config={aluminumConfig}
        cableLayout={aluminumCalculation.cableLayout}
        selectedStrip={selectedStrip}
        onDimension={handleDimension}
        onCableLayout={setCableLayout}
        onFitToOrderSize={setFitToOrderSize}
        onNarrowWidthDiscount={setNarrowWidthDiscountEnabled}
        onOuterKant={setHasOuterKant}
        onCarpetCount={setCarpetCount}
        onClientName={(value) => setProjectMeta('clientName', value)}
        onManagerName={(value) => setProjectMeta('managerName', value)}
        onDrawingComment={(value) => setProjectMeta('drawingComment', value)}
        onUpdateStrip={(key, value) => updateSelectedStrip({ [key]: value })}
        onSelectStripId={selectStrip}
      />
    )
  ) : null;

  const applyBuyerPreset = (presetId: string) => {
    applyPreset(layoutPresets.find((item) => item.id === presetId) ?? layoutPresets[0]);
  };

  const profilesContent = isOptima ? (
    isBuyer ? (
      <BuyerOptimaPalette
        config={config}
        brushOn={optimaBrushOn}
        onBrushOn={setOptimaBrushOn}
        onBrushColor={setOptimaBrushColor}
        onBaseColor={setOptimaBaseColor}
        onKantColor={setOptimaKantColor}
        onHasKant={setOptimaHasKant}
        onModuleLayout={setOptimaModuleLayout}
        onPreset={applyOptimaKitPreset}
        onClearPaint={clearOptimaPaint}
        onReset={() => setIsClearConfirmOpen(true)}
      />
    ) : (
      <OptimaPalette
        config={config}
        onBrushColor={setOptimaBrushColor}
        onBaseColor={setOptimaBaseColor}
        onKantColor={setOptimaKantColor}
        onModuleLayout={setOptimaModuleLayout}
        onPreset={applyOptimaKitPreset}
        onClearPaint={() => setIsClearConfirmOpen(true)}
      />
    )
  ) : isBuyer ? (
    <BuyerPresetPanel
      selectedPatternKey={
        aluminumConfig && aluminumConfig.strips.length > 0
          ? aluminumConfig.layoutPattern?.join('-')
          : undefined
      }
      onApply={applyBuyerPreset}
      onReset={() => setIsClearConfirmOpen(true)}
    />
  ) : (
    <>
      <ModulePalette
        onAdd={(type) => addStrip(type)}
        warning={stripActionWarning}
        presets={
          <PresetPanel
            embedded
            onApply={(presetId) =>
              applyPreset(layoutPresets.find((item) => item.id === presetId) ?? layoutPresets[0])
            }
          />
        }
      />
      {aluminumConfig && (
        <LayoutActionsPanel
          config={aluminumConfig}
          onAutoFill={() => autoFillRemainder()}
          onRequestClearAll={() => setIsClearConfirmOpen(true)}
        />
      )}
    </>
  );

  const canSendQuote = isOptima || Boolean(aluminumConfig && aluminumConfig.strips.length > 0);

  const quoteSummary = isOptima && optimaCalculation
    ? `Optima Pro ${optimaCalculation.overallWidthMm}×${optimaCalculation.overallLengthMm} мм, ${formatMoney(splitDisplayedPrice(optimaCalculation.totalPrice, optimaCalculation.carpetCount).total)} ₽`
    : aluminumCalculation
      ? `Алюминий ${aluminumConfig?.orderLengthMm}×${aluminumConfig?.orderWidthMm} мм, ${formatMoney(splitDisplayedPrice(aluminumCalculation.totalPrice.standard, aluminumCalculation.carpetCount).total)} ₽`
      : '';

  return (
    <div className={`app-root${isBuyer ? ' app-root--buyer' : ''}`}>
      {isNewProjectModalOpen && (
        <AppModal
          kind="newProject"
          projectName={newProjectName}
          onProjectNameChange={setNewProjectName}
          onConfirm={confirmNewProject}
          onCancel={() => setIsNewProjectModalOpen(false)}
        />
      )}

      <ConfirmDialog
        open={isClearConfirmOpen}
        title={isBuyer ? 'Сбросить настройки?' : isOptima ? 'Сбросить покраску?' : 'Очистить полотно?'}
        message={
          isBuyer
            ? 'Размер, цвета и параметры заказа вернутся к начальным.'
            : isOptima
              ? 'Цвета ячеек будут сброшены к базовому. Отменить нельзя.'
              : 'Полотно будет очищено. Отменить это действие нельзя.'
        }
        confirmLabel={isBuyer || isOptima ? 'Сбросить' : 'Очистить'}
        variant="danger"
        onConfirm={handleClearAll}
        onCancel={() => setIsClearConfirmOpen(false)}
      />

      <ConfirmDialog
        open={isManagerBonusOpen && !isBuyer}
        title="Дополнительная скидка"
        message="Поздравляем, у вас дополнительная скидка. Уточняйте у менеджера."
        confirmLabel="Понятно"
        cancelLabel="Закрыть"
        onConfirm={() => setIsManagerBonusOpen(false)}
        onCancel={() => setIsManagerBonusOpen(false)}
      />

      <SendQuoteDialog
        open={isQuoteOpen}
        summary={quoteSummary}
        onClose={() => setIsQuoteOpen(false)}
        onSubmitted={() => {
          setIsQuoteOpen(false);
          showToast('Контакты сохранены. Заявка менеджеру пока не отправляется.', 'neutral');
        }}
      />

      <TopBar
        projectName={config.projectName}
        productKind={productKind}
        onProductKind={handleSwitchKind}
        onProjectName={(value) => setProjectMeta('projectName', value)}
        onOpenProjects={() => setIsProjectsDrawerOpen(true)}
        onOpenHelp={() => setIsHelpDrawerOpen(true)}
        onNewProject={handleNewProject}
        onSave={handleSave}
        onExportPdf={() => runExport('pdf')}
        onExportPng={() => runExport('png')}
        isExporting={isExporting}
        statusMessage={statusMessage}
        isDirty={isDirty}
        buyer={isBuyer}
        canSendQuote={canSendQuote}
        onSendQuote={() => setIsQuoteOpen(true)}
      />

      <div className="app-workspace">
        <aside className="left-panel" aria-label={isOptima ? 'Optima Pro' : 'Профили и шаблоны'}>
          {profilesContent}
        </aside>

        <button
          type="button"
          className="left-panel-toggle"
          onClick={() => setIsLeftDrawerOpen(true)}
          aria-label={
            isBuyer
              ? isOptima
                ? 'Открыть комплектацию Optima Pro'
                : 'Открыть комплектацию'
              : isOptima
                ? 'Открыть панель Optima Pro'
                : 'Открыть панель профилей'
          }
        >
          <Layers3 size={18} aria-hidden />
          <span>{isBuyer ? (isOptima ? 'Optima' : 'Комплектация') : isOptima ? 'Optima' : 'Профили'}</span>
        </button>

        <main className="center-panel">
          <Tabs
            activeTab={isBuyer && activeTab === 'spec' ? 'constructor' : activeTab}
            onChange={setActiveTab}
            buyer={isBuyer}
          />
          <section
            key={activeTab}
            className={`canvas-area${activeTab === 'drawing' ? ' canvas-area--drawing' : ''}`}
            id="canvas-area-export"
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === 'constructor' &&
              (isOptima ? (
                <OptimaConstructorView
                  config={config}
                  onPaintCell={paintOptimaModule}
                  paintEnabled={!isBuyer || optimaBrushOn}
                  buyer={isBuyer}
                  onSizeMm={setOptimaSizeMm}
                />
              ) : (
                aluminumConfig && (
                  <ConstructorView
                    config={aluminumConfig}
                    selectedStripId={isBuyer ? undefined : selectedStripId}
                    onStripClick={handleStripClick}
                    onStripRemove={removeStrip}
                    onOpenHelp={() => setIsHelpDrawerOpen(true)}
                    buyer={isBuyer}
                    onBuyerWidthMm={(value) => handleDimension('orderLengthMm', value)}
                    onBuyerLengthMm={(value) => handleDimension('orderWidthMm', value)}
                  />
                )
              ))}
            {activeTab === 'drawing' && (
              <div className="drawing-desk">
                {isOptima && optimaCalculation ? (
                  <OptimaDrawingSheet config={config} calculation={optimaCalculation} forExport={false} />
                ) : (
                  aluminumConfig &&
                  aluminumCalculation && (
                    <DrawingSheet
                      config={aluminumConfig}
                      calculation={aluminumCalculation}
                      forExport={false}
                      hideFitNotes={isBuyer}
                    />
                  )
                )}
              </div>
            )}
            {activeTab === 'spec' &&
              !isBuyer &&
              (isOptima && optimaCalculation ? (
                <OptimaSpecPanel config={config} calculation={optimaCalculation} />
              ) : (
                aluminumConfig &&
                aluminumCalculation && <SpecPanel config={aluminumConfig} calculation={aluminumCalculation} />
              ))}
          </section>
        </main>

        <aside className="right-panel" aria-label="Параметры и расчёт">
          {isBuyer ? (
            buyerOrderPanel
          ) : (
            <>
              {propertiesPanel}
              <div className="right-panel__calc">
                {isOptima && optimaCalculation ? (
                  <OptimaCalculationPanel calculation={optimaCalculation} />
                ) : (
                  aluminumCalculation && (
                    <CalculationPanel
                      calculation={aluminumCalculation}
                      warnings={warnings}
                      onOpenHelp={() => setIsHelpDrawerOpen(true)}
                      selectedGrade={selectedGrade}
                      onGradeChange={setSelectedGrade}
                    />
                  )
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      <div className="mobile-sticky-summary">
        {isBuyer ? (
          buyerOrderPanelCompact
        ) : isOptima && optimaCalculation ? (
          <OptimaCalculationSummary
            calculation={optimaCalculation}
            compact
            onExpandDetails={() => setMobileSheet('calc')}
          />
        ) : (
          aluminumCalculation && (
            <CalculationSummary
              calculation={aluminumCalculation}
              compact
              showStatusBadge={!warnings[0]}
              footerNote={warnings[0]}
              onOpenHelp={() => setIsHelpDrawerOpen(true)}
              onExpandDetails={() => setMobileSheet('calc')}
              selectedGrade={selectedGrade}
              onGradeChange={setSelectedGrade}
            />
          )
        )}
      </div>

      <div className="mobile-bottom-bar" role="navigation" aria-label="Мобильная навигация">
        <button
          type="button"
          className={`mobile-bottom-bar__item${mobileSheet === 'profiles' ? ' mobile-bottom-bar__item--active' : ''}`}
          onClick={() => setMobileSheet((prev) => (prev === 'profiles' ? null : 'profiles'))}
        >
          <Layers3 size={20} aria-hidden />
          <span>{isOptima ? 'Optima' : isBuyer ? 'Комплект' : 'Профили'}</span>
        </button>
        <button
          type="button"
          className={`mobile-bottom-bar__item${mobileSheet === 'params' ? ' mobile-bottom-bar__item--active' : ''}`}
          onClick={() => setMobileSheet((prev) => (prev === 'params' ? null : 'params'))}
        >
          <Settings2 size={20} aria-hidden />
          <span>Параметры</span>
        </button>
        <button
          type="button"
          className={`mobile-bottom-bar__item${mobileSheet === 'calc' ? ' mobile-bottom-bar__item--active' : ''}`}
          onClick={() => setMobileSheet((prev) => (prev === 'calc' ? null : 'calc'))}
        >
          <Calculator size={20} aria-hidden />
          <span>Итог</span>
        </button>
      </div>

      <Drawer open={isProjectsDrawerOpen} onClose={() => setIsProjectsDrawerOpen(false)} title="Проекты" side="right">
        <ProjectStoragePanel
          projects={projects}
          currentProjectId={config.id}
          currentKind={productKind}
          onLoad={handleLoadProject}
          onDelete={deleteProject}
          onLoadDemo={loadDemoProjects}
          onSaveAsVariant={saveAsVariant}
        />
      </Drawer>

      <Drawer
        open={isHelpDrawerOpen}
        onClose={() => setIsHelpDrawerOpen(false)}
        title={
          productKind === 'optimaPro'
            ? 'Как работать · Модульный ковёр Optima Pro'
            : 'Как работать · Алюминиевый ковёр'
        }
        side="right"
      >
        <HelpGuide productKind={productKind} buyer={isBuyer} />
      </Drawer>

      <Drawer
        open={isLeftDrawerOpen}
        onClose={() => setIsLeftDrawerOpen(false)}
        title={isOptima ? 'Optima Pro' : isBuyer ? 'Комплектация' : 'Профили'}
        side="left"
      >
        {profilesContent}
      </Drawer>

      <BottomSheet
        open={mobileSheet === 'profiles'}
        onClose={() => setMobileSheet(null)}
        title={isOptima ? 'Optima Pro' : isBuyer ? 'Комплектация' : 'Профили'}
      >
        {profilesContent}
      </BottomSheet>

      <BottomSheet open={mobileSheet === 'params'} onClose={() => setMobileSheet(null)} title="Параметры">
        {propertiesPanel}
      </BottomSheet>

      <BottomSheet open={mobileSheet === 'calc'} onClose={() => setMobileSheet(null)} title="Расчёт и итог">
        {isBuyer ? (
          buyerOrderPanel
        ) : isOptima && optimaCalculation ? (
          <OptimaCalculationPanel calculation={optimaCalculation} />
        ) : (
          aluminumCalculation && (
            <CalculationPanel
              calculation={aluminumCalculation}
              warnings={warnings}
              onOpenHelp={() => setIsHelpDrawerOpen(true)}
              selectedGrade={selectedGrade}
              onGradeChange={setSelectedGrade}
            />
          )
        )}
      </BottomSheet>

      <div className="export-capture-root" aria-hidden="true">
        {isOptima && optimaCalculation ? (
          <OptimaDrawingSheet config={config} calculation={optimaCalculation} forExport />
        ) : (
          aluminumConfig &&
          aluminumCalculation && (
            <DrawingSheet
              config={aluminumConfig}
              calculation={aluminumCalculation}
              forExport
              hideFitNotes={isBuyer}
            />
          )
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
