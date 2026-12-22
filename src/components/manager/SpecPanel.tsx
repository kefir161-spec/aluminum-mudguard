import type { CalculationResult, ProductConfig } from '../../domain/types';
import { formatMoney, formatNumber } from '../../domain/calculations';
import { getOverallAreaM2, getProfileAreaM2 } from '../../domain/priceDisplay';
import { formatCarpetCountSuffix } from '../../domain/carpetCount';
import { formatMatSizePair } from '../../domain/dimensionLabels';
import { moduleDefinitions } from '../../domain/moduleDefinitions';

type Props = {
  config: ProductConfig;
  calculation: CalculationResult;
};

export const SpecPanel = ({ config, calculation }: Props) => {
  const rows = calculation.byType.filter((row) => row.count > 0);
  const carpetCount = calculation.carpetCount || 1;
  const forCarpets = formatCarpetCountSuffix(carpetCount);
  const cableCount = (calculation.cableLayout?.count ?? 0) * carpetCount;
  const cableText = calculation.cableLayout
    ? `${cableCount} шт.${
        calculation.cableLayout.spacingsMm.length ? `, шаг ${calculation.cableLayout.spacingsMm.join(', ')} мм` : ''
      }`
    : 'не размещены';
  const labelSpan = 6;

  return (
    <div className="spec-panel">
      <h2 className="spec-panel__title">Спецификация</h2>
      <div className="spec-table-wrap">
        <table className="data-table data-table--spec">
          <thead>
            <tr>
              <th rowSpan={2}>№</th>
              <th rowSpan={2}>Профиль</th>
              <th rowSpan={2}>Планки, шт.</th>
              <th rowSpan={2}>Суммарная ширина, мм</th>
              <th rowSpan={2}>Длина планки, мм</th>
              <th rowSpan={2}>Площадь, м²</th>
              <th colSpan={2} className="spec-group">
                Стандарт
              </th>
              <th colSpan={2} className="spec-group">
                Усиленная
              </th>
            </tr>
            <tr>
              <th className="spec-group">Цена, ₽/м²</th>
              <th>Стоимость</th>
              <th className="spec-group">Цена, ₽/м²</th>
              <th>Стоимость</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.type}>
                <td>{index + 1}</td>
                <td>{moduleDefinitions[row.type].shortName}</td>
                <td>{row.count}</td>
                <td>{formatNumber(row.totalWidthMm, 1)}</td>
                <td>{formatNumber(config.totalLengthMm, 1)}</td>
                <td>{formatNumber(row.areaM2, 3)}</td>
                <td className="spec-group">{formatMoney(row.unitPrice.standard)}</td>
                <td>{formatMoney(row.price.standard)} ₽</td>
                <td className="spec-group">{formatMoney(row.unitPrice.reinforced)}</td>
                <td>{formatMoney(row.price.reinforced)} ₽</td>
              </tr>
            ))}
            {calculation.kantEnabled && (
              <tr>
                <td>{rows.length + 1}</td>
                <td>Кант</td>
                <td>-</td>
                <td>{formatNumber(calculation.kantWidthMm, 1)}</td>
                <td>{formatNumber(calculation.kantLinearMeters * 1000, 1)}</td>
                <td>{formatNumber(calculation.kantLinearMeters, 3)} пог. м</td>
                <td className="spec-group" title="₽/пог. м">
                  {formatMoney(calculation.kantUnitPrice)}
                </td>
                <td>{formatMoney(calculation.kantPrice)} ₽</td>
                <td className="spec-group" title="₽/пог. м">
                  {formatMoney(calculation.kantUnitPrice)}
                </td>
                <td>{formatMoney(calculation.kantPrice)} ₽</td>
              </tr>
            )}
            {calculation.narrowWidthDiscountApplied && (
              <tr className="spec-summary-row">
                <td colSpan={labelSpan} className="spec-summary-label">
                  Скидка −{calculation.narrowWidthDiscountPercent}%
                </td>
                <td colSpan={2} className="spec-group">
                  −{formatMoney(calculation.narrowWidthDiscountAmount.standard)} ₽
                </td>
                <td colSpan={2} className="spec-group">
                  −{formatMoney(calculation.narrowWidthDiscountAmount.reinforced)} ₽
                </td>
              </tr>
            )}
            <tr className="spec-summary-row spec-summary-row--total">
              <td colSpan={labelSpan} className="spec-summary-label">
                Итого{forCarpets ? ` ${forCarpets}` : ''}
              </td>
              <td colSpan={2} className="spec-group">
                {formatMoney(calculation.totalPrice.standard)} ₽
              </td>
              <td colSpan={2} className="spec-group">
                {formatMoney(calculation.totalPrice.reinforced)} ₽
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="spec-details">
        <p>
          <strong>Комплектующие:</strong> заглушки — {calculation.plugCount} шт.; втулки — {calculation.bushingCount}{' '}
          шт.; тросы — {cableText}.
        </p>
        <p>
          <strong>Габарит:</strong> {formatNumber(getOverallAreaM2(calculation), 3)} м²
          {forCarpets ? ` ${forCarpets}` : ''}. <strong>Площадь профилей:</strong>{' '}
          {formatNumber(getProfileAreaM2(calculation), 3)} м² (по ней считается стоимость вставок).
        </p>
        {carpetCount > 1 && (
          <p>
            <strong>Количество ковров:</strong> {carpetCount} шт.
          </p>
        )}
        {calculation.kantEnabled && (
          <p>
            <strong>Кант:</strong> цена {formatMoney(calculation.kantUnitPrice)} ₽/пог. м. Габарит с кантом{' '}
            {formatMatSizePair(calculation.kantOverallLengthMm, calculation.kantOverallWidthMm)}.
          </p>
        )}
      </div>
    </div>
  );
};
