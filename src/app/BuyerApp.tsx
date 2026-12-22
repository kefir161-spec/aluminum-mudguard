import { useEffect, useState } from 'react';
import { BuyerOptimaPalette } from '../components/buyer/BuyerOptimaPanels';
import { BuyerOrderPanel } from '../components/buyer/BuyerOrderPanel';
import { BuyerPresetPanel } from '../components/buyer/BuyerPresetPanel';
import { SendQuoteDialog } from '../components/buyer/SendQuoteDialog';
import { ConstructorView } from '../components/shared/ConstructorView';
import { OptimaConstructorView } from '../components/shared/OptimaConstructorView';
import { TopBar } from '../components/shared/TopBar';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/useToast';
import { formatMoney } from '../domain/calculations';
import { getLayoutPreset } from '../domain/presets';
import { splitDisplayedPrice } from '../domain/priceDisplay';
import type { CalculatedProject } from '../domain/projects';
import type { ProductKind } from '../domain/types';
import { useConfiguratorStore } from '../store/configuratorStore';
import { AppShell } from './AppShell';
import { useAppShell } from './useAppShell';
import { useEditorSession } from './useEditorSession';

/** Строка о заказе, которая сохраняется вместе с контактами. */
const summarizeOrder = (project: CalculatedProject): string => {
  if (project.kind === 'optimaPro') {
    const { overallWidthMm, overallLengthMm, totalPrice, carpetCount } = project.calculation;
    const { total } = splitDisplayedPrice(totalPrice, carpetCount);
    return `Optima Pro ${overallWidthMm}×${overallLengthMm} мм, ${formatMoney(total)} ₽`;
  }
  const { orderLengthMm, orderWidthMm } = project.config;
  const { total } = splitDisplayedPrice(project.calculation.totalPrice.standard, project.calculation.carpetCount);
  return `Алюминий ${orderLengthMm}×${orderWidthMm} мм, ${formatMoney(total)} ₽`;
};

/** Версия для покупателя (`/buy`): выбор готовой комплектации, цена и контакты. */
export const BuyerApp = () => {
  const store = useConfiguratorStore();
  const { config, persistDraft } = store;
  const { project, drawingExport, switchKind } = useEditorSession();
  const shell = useAppShell();
  const { showToast } = useToast();
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [brushOn, setBrushOn] = useState(false);

  // У покупателя нет кнопки «Сохранить»: черновик пишется сам и переживает перезагрузку.
  useEffect(() => {
    persistDraft();
  }, [persistDraft, config]);

  const handleKind = (kind: ProductKind) => {
    setBrushOn(false);
    switchKind(kind);
  };

  const handleReset = () => {
    store.newProject();
    setBrushOn(false);
    setIsResetOpen(false);
    showToast('Настройки сброшены', 'neutral');
  };

  const openQuote = () => setIsQuoteOpen(true);
  const isOptima = project.kind === 'optimaPro';
  const canSendQuote = project.kind === 'optimaPro' || project.config.strips.length > 0;

  const renderOrderPanel = (compact = false) =>
    project.kind === 'optimaPro' ? (
      <BuyerOrderPanel
        kind="optima"
        compact={compact}
        config={project.config}
        calculation={project.calculation}
        onCarpetCount={store.setCarpetCount}
        onSend={openQuote}
      />
    ) : (
      <BuyerOrderPanel
        kind="aluminum"
        compact={compact}
        config={project.config}
        calculation={project.calculation}
        hasFill={project.config.strips.length > 0}
        onCarpetCount={store.setCarpetCount}
        onOuterKant={store.setHasOuterKant}
        onPit={(enabled) => store.setDimensions({ dimensionSource: enabled ? 'pit' : 'carpet' })}
        onSend={openQuote}
      />
    );
  const orderPanel = renderOrderPanel();

  const palette =
    project.kind === 'optimaPro' ? (
      <BuyerOptimaPalette
        config={project.config}
        brushOn={brushOn}
        onBrushOn={setBrushOn}
        onBrushColor={store.setOptimaBrushColor}
        onBaseColor={store.setOptimaBaseColor}
        onKantColor={store.setOptimaKantColor}
        onHasKant={store.setOptimaHasKant}
        onModuleLayout={store.setOptimaModuleLayout}
        onPreset={store.applyOptimaKitPreset}
        onClearPaint={store.clearOptimaPaint}
        onReset={() => setIsResetOpen(true)}
      />
    ) : (
      <BuyerPresetPanel
        selectedPatternKey={
          project.config.strips.length > 0 ? project.config.layoutPattern?.join('-') : undefined
        }
        onApply={(presetId) => store.applyPreset(getLayoutPreset(presetId))}
        onReset={() => setIsResetOpen(true)}
      />
    );

  return (
    <AppShell
      mode="buyer"
      project={project}
      shell={shell}
      tabs={['constructor', 'drawing']}
      topBar={
        <TopBar
          productKind={project.kind}
          onProductKind={handleKind}
          onOpenHelp={shell.openHelp}
          onExport={drawingExport.runExport}
          isExporting={drawingExport.isExporting}
          status={drawingExport.status}
          compactAction={
            <Button
              variant="primary"
              onClick={openQuote}
              disabled={drawingExport.isExporting || !canSendQuote}
              size="sm"
            >
              Контакты
            </Button>
          }
        />
      }
      leftPanel={{
        title: isOptima ? 'Optima Pro' : 'Комплектация',
        toggleText: isOptima ? 'Optima' : 'Комплектация',
        toggleLabel: isOptima ? 'Открыть комплектацию Optima Pro' : 'Открыть комплектацию',
        mobileText: isOptima ? 'Optima' : 'Комплект',
        content: palette,
      }}
      constructorTab={
        project.kind === 'optimaPro' ? (
          <OptimaConstructorView
            config={project.config}
            onPaintCell={store.paintOptimaModule}
            paintEnabled={brushOn}
            onBuyerSizeMm={store.setOptimaSizeMm}
          />
        ) : (
          <ConstructorView
            config={project.config}
            onOpenHelp={shell.openHelp}
            onBuyerSizeMm={({ widthMm, lengthMm }) =>
              store.setDimensions(widthMm === undefined ? { orderWidthMm: lengthMm } : { orderLengthMm: widthMm })
            }
          />
        )
      }
      rightPanel={orderPanel}
      paramsSheet={orderPanel}
      calcSheet={orderPanel}
      stickySummary={renderOrderPanel(true)}
      overlays={
        <>
          <ConfirmDialog
            open={isResetOpen}
            title="Сбросить настройки?"
            message="Размер, цвета и параметры заказа вернутся к начальным."
            confirmLabel="Сбросить"
            variant="danger"
            onConfirm={handleReset}
            onCancel={() => setIsResetOpen(false)}
          />
          <SendQuoteDialog
            open={isQuoteOpen}
            summary={summarizeOrder(project)}
            onClose={() => setIsQuoteOpen(false)}
            onSubmitted={() => {
              setIsQuoteOpen(false);
              showToast('Контакты сохранены. Заявка менеджеру пока не отправляется.', 'neutral');
            }}
          />
        </>
      }
    />
  );
};
