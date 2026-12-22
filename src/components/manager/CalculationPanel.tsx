import { AlertTriangle, ChevronUp } from 'lucide-react';
import { useMemo } from 'react';
import type { CalculationResult, ProfileGrade } from '../../domain/types';
import { formatMoney, formatNumber } from '../../domain/calculations';
import { formatCarpetCountSuffix } from '../../domain/carpetCount';
import {
  getGradePrice,
  getGradeSurcharge,
  getProfileAreaM2,
  PRICE_WITHOUT_DELIVERY_NOTE,
  PROFILE_GRADE_LABEL,
} from '../../domain/priceDisplay';
import { Button } from '../ui/Button';
import { MetricCard } from '../ui/MetricCard';
import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';

type Props = {
  calculation: CalculationResult;
  warnings: string[];
  compact?: boolean;
  onExpandDetails?: () => void;
  showStatusBadge?: boolean;
  footerNote?: string;
  onOpenHelp?: () => void;
  selectedGrade?: ProfileGrade;
  onGradeChange?: (grade: ProfileGrade) => void;
};

const getFillStatus = (calculation: CalculationResult): { tone: 'success' | 'warning' | 'error'; label: string } => {
  if (calculation.isOverfilled) {
    return { tone: 'error', label: `Переполнение ${Math.abs(calculation.remainderMm)} мм` };
  }
  if (calculation.isUnderfilled) {
    return { tone: 'warning', label: `Остаток ${calculation.remainderMm} мм` };
  }
  if (calculation.fitApplied && calculation.isFullyFitted) {
    return { tone: 'success', label: 'Подогнано под заказ' };
  }
  return { tone: 'success', label: 'Заполнено корректно' };
};

const CalcFooterNote = ({ text, onOpenHelp }: { text: string; onOpenHelp?: () => void }) => (
  <div className="calc-panel__footer-note" role="status">
    <AlertTriangle size={16} aria-hidden />
    <div className="calc-panel__footer-copy">
      <strong>{text}</strong>
      {onOpenHelp && (
        <button type="button" className="calc-panel__help-link" onClick={onOpenHelp}>
          Открыть инструкцию
        </button>
      )}
    </div>
  </div>
);

export const CalculationSummary = ({
  calculation,
  compact = false,
  onExpandDetails,
  showStatusBadge = true,
  footerNote,
  onOpenHelp,
  selectedGrade = 'standard',
  onGradeChange,
}: Omit<Props, 'warnings'>) => {
  const status = getFillStatus(calculation);
  const stripCount = calculation.byType.reduce((sum, item) => sum + item.count, 0);
  const forCarpets = formatCarpetCountSuffix(calculation.carpetCount);
  const profileArea = getProfileAreaM2(calculation);
  const hasContent = stripCount > 0;
  const surcharge = getGradeSurcharge(calculation);
  const selectedPrice = getGradePrice(calculation, selectedGrade);

  return (
    <div className="calc-summary">
      <div className="calc-summary__metrics">
        {showStatusBadge && (
          <div className="calc-summary__status">
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          </div>
        )}
        {forCarpets && <MetricCard label="Ковров" value={String(calculation.carpetCount)} />}
        {hasContent ? (
          <>
            <MetricCard
              label={forCarpets ? `Площадь ${forCarpets}` : 'Площадь'}
              value={`${formatNumber(profileArea, 3)} м²`}
            />
            <MetricCard label="Полос" value={String(stripCount)} />
          </>
        ) : (
          <div className="calc-summary__empty">
            <p>Выберите наполнение для расчёта</p>
          </div>
        )}
      </div>

      {hasContent && (
        <>
          <div className="calc-grade" role="group" aria-label="Исполнение профиля">
            {(['standard', 'reinforced'] as const).map((grade) => {
              const active = selectedGrade === grade;
              return (
                <button
                  key={grade}
                  type="button"
                  className={`calc-grade__option${active ? ' calc-grade__option--active' : ''}`}
                  aria-pressed={active}
                  onClick={() => onGradeChange?.(grade)}
                >
                  {PROFILE_GRADE_LABEL[grade]}
                </button>
              );
            })}
          </div>
          <div className="calc-summary__total">
            <strong className="calc-summary__total-value">{formatMoney(selectedPrice)} ₽</strong>
            {selectedGrade === 'reinforced' && (
              <span className="calc-summary__total-hint">+{formatMoney(surcharge)} ₽ к стандарту</span>
            )}
            <span className="calc-summary__total-note">{PRICE_WITHOUT_DELIVERY_NOTE}</span>
          </div>
        </>
      )}

      {compact && onExpandDetails && (
        <Button variant="ghost" size="sm" onClick={onExpandDetails} className="calc-summary__expand">
          Подробнее
          <ChevronUp size={14} aria-hidden />
        </Button>
      )}
      {footerNote && <CalcFooterNote text={footerNote} onOpenHelp={onOpenHelp} />}
    </div>
  );
};

export const CalculationPanel = ({
  calculation,
  warnings,
  onOpenHelp,
  selectedGrade = 'standard',
  onGradeChange,
}: Props) => {
  const footerWarning = useMemo(() => warnings[0], [warnings]);

  return (
    <Panel className="calc-panel">
      <CalculationSummary
        calculation={calculation}
        showStatusBadge={!footerWarning}
        selectedGrade={selectedGrade}
        onGradeChange={onGradeChange}
        onOpenHelp={onOpenHelp}
      />
      {footerWarning && <CalcFooterNote text={footerWarning} onOpenHelp={onOpenHelp} />}
    </Panel>
  );
};
