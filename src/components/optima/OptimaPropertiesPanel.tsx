import { calculateOptima } from '../../domain/optima/calculate';
import { overallSizeMm } from '../../domain/optima/geometry';
import type { OptimaProConfig } from '../../domain/optima/types';
import { NumericMmField } from '../NumericMmField';
import { AccordionSection } from '../ui/AccordionSection';
import { Panel } from '../ui/Panel';
import { SectionHeader } from '../ui/SectionHeader';

type Props = {
  config: OptimaProConfig;
  onSizeMm: (partial: { widthMm?: number; lengthMm?: number }) => void;
  onHasKant: (hasKant: boolean) => void;
  onCarpetCount: (count: number) => void;
  onClientName: (value: string) => void;
  onManagerName: (value: string) => void;
  onDrawingComment: (value: string) => void;
};

export const OptimaPropertiesPanel = ({
  config,
  onSizeMm,
  onHasKant,
  onCarpetCount,
  onClientName,
  onManagerName,
  onDrawingComment,
}: Props) => {
  const calc = calculateOptima(config);
  const widthMm = overallSizeMm(config.cols, config.hasKant);
  const lengthMm = overallSizeMm(config.rows, config.hasKant);

  return (
    <Panel className="properties-panel">
      <SectionHeader title="Параметры" subtitle="Размер со snap к сетке 150 мм" />

      <AccordionSection title="Размеры" defaultOpen>
        <div className="dimension-fields">
          <div className="dimension-field">
            <label className="ui-field-label" htmlFor="optima-width">
              Ширина, мм
            </label>
            <NumericMmField
              variant="mm"
              value={widthMm}
              min={150}
              max={150 * 41}
              fractionDigits={0}
              onCommit={(value) => onSizeMm({ widthMm: value })}
            />
            <p className="field-hint">
              {config.cols} модулей
              {config.hasKant ? ' + кант' : ''} → {calc.overallWidthMm} мм
            </p>
          </div>
          <div className="dimension-field">
            <label className="ui-field-label" htmlFor="optima-length">
              Длина, мм
            </label>
            <NumericMmField
              variant="mm"
              value={lengthMm}
              min={150}
              max={150 * 41}
              fractionDigits={0}
              onCommit={(value) => onSizeMm({ lengthMm: value })}
            />
            <p className="field-hint">
              {config.rows} модулей
              {config.hasKant ? ' + кант' : ''} → {calc.overallLengthMm} мм
            </p>
          </div>
        </div>

        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={config.hasKant}
            onChange={(event) => onHasKant(event.target.checked)}
          />
          <span>Кант и углы по периметру</span>
        </label>
      </AccordionSection>

      <AccordionSection title="Заказ" defaultOpen={false}>
        <label className="ui-field-label" htmlFor="optima-carpet-count">
          Число ковров
        </label>
        <NumericMmField
          value={config.carpetCount}
          min={1}
          max={99}
          fractionDigits={0}
          onCommit={onCarpetCount}
        />

        <label className="ui-field-label" htmlFor="optima-client">
          Клиент
        </label>
        <input
          id="optima-client"
          className="ui-input"
          value={config.clientName ?? ''}
          onChange={(event) => onClientName(event.target.value)}
        />

        <label className="ui-field-label" htmlFor="optima-manager">
          Менеджер
        </label>
        <input
          id="optima-manager"
          className="ui-input"
          value={config.managerName ?? ''}
          onChange={(event) => onManagerName(event.target.value)}
        />

        <label className="ui-field-label" htmlFor="optima-comment">
          Комментарий на чертеже
        </label>
        <textarea
          id="optima-comment"
          className="ui-textarea"
          rows={3}
          value={config.drawingComment ?? ''}
          onChange={(event) => onDrawingComment(event.target.value)}
        />
      </AccordionSection>
    </Panel>
  );
};
