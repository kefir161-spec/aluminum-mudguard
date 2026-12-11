import { OPTIMA_COLORS } from '../../domain/optima/constants';
import type { OptimaCalculation } from '../../domain/optima/types';
import { MetricCard } from '../ui/MetricCard';
import { Panel } from '../ui/Panel';
import { SectionHeader } from '../ui/SectionHeader';
import { StatusBadge } from '../ui/StatusBadge';

type Props = {
  calculation: OptimaCalculation;
};

const money = (value: number) =>
  `${Math.round(value).toLocaleString('ru-RU')} ₽`;

export const OptimaCalculationPanel = ({ calculation }: Props) => (
  <Panel className="calculation-panel">
    <SectionHeader
      title="Расчёт"
      subtitle={
        calculation.usingKitPrice
          ? 'Цена готового комплекта'
          : 'Сборка по составу · розница'
      }
      action={
        <StatusBadge tone="success">
          {calculation.overallWidthMm}×{calculation.overallLengthMm} мм
        </StatusBadge>
      }
    />

    <div className="metrics-grid">
      <MetricCard label="Модули" value={`${calculation.moduleCount} шт`} />
      <MetricCard label="Площадь" value={`${calculation.fieldAreaM2.toFixed(3)} м²`} />
      <MetricCard label="Вес" value={`${calculation.weightKg.toFixed(2)} кг`} />
      <MetricCard label="Итого" value={money(calculation.totalPrice)} />
    </div>

    {calculation.hasKant && (
      <p className="field-hint">
        Кант 1: {calculation.kant1Count * calculation.carpetCount} · Кант 2:{' '}
        {calculation.kant2Count * calculation.carpetCount} · Углы:{' '}
        {calculation.cornerCount * calculation.carpetCount}
        {calculation.carpetCount > 1 ? ` (${calculation.carpetCount} ковров)` : ''}
      </p>
    )}

    {calculation.modulesByColor.length > 1 && (
      <div className="optima-color-breakdown">
        <p className="ui-field-label">По цветам модулей</p>
        <ul>
          {calculation.modulesByColor.map((row) => (
            <li key={row.colorId}>
              {OPTIMA_COLORS[row.colorId].ral}: {row.count} шт · {money(row.price * calculation.carpetCount)}
            </li>
          ))}
        </ul>
      </div>
    )}
  </Panel>
);

export const OptimaCalculationSummary = ({
  calculation,
  compact,
  onExpandDetails,
}: {
  calculation: OptimaCalculation;
  compact?: boolean;
  onExpandDetails?: () => void;
}) => (
  <div className={`calc-summary${compact ? ' calc-summary--compact' : ''}`}>
    <strong>{money(calculation.totalPrice)}</strong>
    <span className="field-hint">
      {calculation.overallWidthMm}×{calculation.overallLengthMm} · {calculation.moduleCount} мод.
    </span>
    {onExpandDetails && (
      <button type="button" className="ui-link-btn" onClick={onExpandDetails}>
        Подробнее
      </button>
    )}
  </div>
);
