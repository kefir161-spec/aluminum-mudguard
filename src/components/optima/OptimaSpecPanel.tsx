import { OPTIMA_COLORS, OPTIMA_THICKNESS_MM } from '../../domain/optima/constants';
import type { OptimaCalculation, OptimaProConfig } from '../../domain/optima/types';
import { Panel } from '../ui/Panel';
import { SectionHeader } from '../ui/SectionHeader';

type Props = {
  config: OptimaProConfig;
  calculation: OptimaCalculation;
};

const money = (value: number) => `${Math.round(value).toLocaleString('ru-RU')} ₽`;

const MetaRow = ({ label, value }: { label: string; value: string }) => (
  <div className="optima-spec__meta-row">
    <dt>{label}</dt>
    <dd>{value}</dd>
  </div>
);

export const OptimaSpecPanel = ({ config, calculation }: Props) => (
  <Panel className="spec-panel optima-spec">
    <SectionHeader title="Спецификация" subtitle="Optima Pro · полипропилен" />

    <dl className="optima-spec__meta">
      <MetaRow label="Проект" value={config.projectName?.trim() || '—'} />
      <MetaRow
        label="Габарит"
        value={`${calculation.overallWidthMm}×${calculation.overallLengthMm}×${OPTIMA_THICKNESS_MM} мм`}
      />
      <MetaRow
        label="Сетка"
        value={`${calculation.cols}×${calculation.rows} модулей${calculation.hasKant ? ' + кант' : ' без канта'}`}
      />
      <MetaRow label="Базовый цвет" value={OPTIMA_COLORS[config.baseColor].ral} />
      {calculation.hasKant && (
        <MetaRow label="Цвет канта" value={OPTIMA_COLORS[config.kantColor].ral} />
      )}
      <MetaRow label="Вес" value={`${calculation.weightKg.toFixed(2)} кг`} />
      <MetaRow label="Ковров" value={String(calculation.carpetCount)} />
      <MetaRow label="Площадь модулей" value={`${calculation.fieldAreaM2.toFixed(3)} м²`} />
    </dl>

    <div className="spec-table-wrap">
      <table className="data-table data-table--compact data-table--spec optima-spec__table">
        <thead>
          <tr>
            <th>№</th>
            <th>Наименование</th>
            <th>Ед.</th>
            <th>Кол-во</th>
            <th>Цена</th>
            <th>Сумма</th>
          </tr>
        </thead>
        <tbody>
          {calculation.lines.map((line, index) => (
            <tr key={line.id}>
              <td>{index + 1}</td>
              <td>{line.name}</td>
              <td>{line.unit}</td>
              <td>{line.unit === 'м2' ? line.qty.toFixed(3) : Math.round(line.qty)}</td>
              <td>{money(line.unitPrice)}</td>
              <td>{money(line.price)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={5} className="spec-summary-label">
              Розница
            </td>
            <td>{money(calculation.subtotalPrice)}</td>
          </tr>
          <tr>
            <td colSpan={5} className="spec-summary-label">
              Скидка{calculation.discountPercent > 0 ? ` ${calculation.discountPercent}%` : ''}
            </td>
            <td>
              {calculation.discountPercent > 0 ? `−${money(calculation.discountAmount)}` : '—'}
            </td>
          </tr>
          <tr className="spec-summary-row--total">
            <td colSpan={5} className="spec-summary-label">
              Итого
            </td>
            <td>{money(calculation.totalPrice)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  </Panel>
);
