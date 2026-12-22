import { OPTIMA_COLORS } from '../../domain/optima/constants';
import type { OptimaCalculation } from '../../domain/optima/types';
import { PRICE_WITHOUT_DELIVERY_NOTE } from '../../domain/priceDisplay';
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

    <div className="optima-discount">
      <div className="optima-discount__row">
        <span>Розница</span>
        <strong>{money(calculation.subtotalPrice)}</strong>
      </div>
      <div className="optima-discount__row">
        <span>
          Скидка
          {calculation.discountPercent > 0 ? ` ${calculation.discountPercent}%` : ''}
        </span>
        <strong>
          {calculation.discountPercent > 0 ? `−${money(calculation.discountAmount)}` : 'нет'}
        </strong>
      </div>
      <div className="optima-discount__row optima-discount__row--total">
        <span>К оплате</span>
        <strong>{money(calculation.totalPrice)}</strong>
      </div>
      <p className="calc-summary__total-note">{PRICE_WITHOUT_DELIVERY_NOTE}</p>
      {calculation.managerBonusEligible && (
        <p className="optima-discount__bonus">
          Доступна дополнительная скидка — уточняйте у менеджера
        </p>
      )}
    </div>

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
    <span className="calc-summary__total-note">{PRICE_WITHOUT_DELIVERY_NOTE}</span>
    <span className="field-hint">
      {calculation.overallWidthMm}×{calculation.overallLengthMm} · {calculation.moduleCount} мод.
      {calculation.discountPercent > 0 ? ` · −${calculation.discountPercent}%` : ''}
    </span>
    {onExpandDetails && (
      <button type="button" className="ui-link-btn" onClick={onExpandDetails}>
        Подробнее
      </button>
    )}
  </div>
);
