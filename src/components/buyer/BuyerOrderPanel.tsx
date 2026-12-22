import { formatMoney } from '../../domain/calculations';
import { layoutPresets } from '../../domain/presets';
import { PRICE_WITHOUT_DELIVERY_NOTE, splitDisplayedPrice } from '../../domain/priceDisplay';
import type { CalculationResult, ProductConfig } from '../../domain/types';
import { optimaSizeSummaryName } from '../../domain/optima/presets';
import type { OptimaCalculation, OptimaProConfig } from '../../domain/optima/types';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';
import { BuyerCountStepper } from './BuyerCountStepper';

type AluminumProps = {
  kind: 'aluminum';
  config: ProductConfig;
  calculation: CalculationResult;
  hasFill: boolean;
  onCarpetCount: (count: number) => void;
  onOuterKant: (enabled: boolean) => void;
  onPit: (enabled: boolean) => void;
  onSend: () => void;
};

type OptimaProps = {
  kind: 'optima';
  config: OptimaProConfig;
  calculation: OptimaCalculation;
  onCarpetCount: (count: number) => void;
  onSend: () => void;
};

type Props = (AluminumProps | OptimaProps) & {
  compact?: boolean;
};

const money = (value: number) => `${formatMoney(value)} ₽`;

export const BUYER_QUOTE_ACTION = 'Оставить контакты';

export const BuyerOrderPanel = (props: Props) => {
  const count = props.kind === 'optima' ? props.config.carpetCount : (props.config.carpetCount ?? 1);
  const pit = props.kind === 'aluminum' && props.config.dimensionSource === 'pit';
  const kant = props.kind === 'aluminum' && Boolean(props.config.hasOuterKant) && !pit;
  const priceReady = props.kind === 'optima' || props.hasFill;
  const rawTotal =
    props.kind === 'optima' ? props.calculation.totalPrice : props.calculation.totalPrice.standard;
  const { unit, total } = splitDisplayedPrice(rawTotal, count);
  const sizeLabel =
    props.kind === 'optima'
      ? `${props.calculation.overallWidthMm} × ${props.calculation.overallLengthMm} мм`
      : `${props.config.orderLengthMm} × ${props.config.orderWidthMm} мм`;
  const kitLabel =
    props.kind === 'optima'
      ? optimaSizeSummaryName(props.config.cols, props.config.rows)
      : !props.hasFill
        ? 'Не выбрана'
        : (layoutPresets.find((preset) => preset.pattern.join('-') === props.config.layoutPattern?.join('-'))
            ?.name ?? 'Своя комплектация');
  const productLabel = props.kind === 'optima' ? 'Модульный ковёр Optima Pro' : 'Алюминиевый ковёр';
  const priceBlock = (
    <div className={`buyer-order__price${props.compact ? ' buyer-order__price--compact' : ''}`}>
      {priceReady ? (
        <>
          {count > 1 && (
            <p className="buyer-order__unit">
              За ковёр <strong>{money(unit)}</strong>
            </p>
          )}
          <p className="buyer-calc__label">{count > 1 ? 'Итого' : 'Стоимость'}</p>
          <strong className="buyer-calc__price">{money(total)}</strong>
          <p className="calc-summary__total-note">{PRICE_WITHOUT_DELIVERY_NOTE}</p>
        </>
      ) : (
        <p className="field-hint">Сначала выберите комплектацию</p>
      )}
      <Button variant="primary" fullWidth onClick={props.onSend} disabled={!priceReady}>
        {BUYER_QUOTE_ACTION}
      </Button>
    </div>
  );

  if (props.compact) {
    return <Panel className="buyer-order buyer-order--compact">{priceBlock}</Panel>;
  }

  return (
    <Panel className="buyer-order">
      <div className="buyer-order__body">
        <div className="buyer-order__product">
          <p className="buyer-order__kicker">{productLabel}</p>
          <strong className="buyer-order__kit">{kitLabel}</strong>
          <p className="buyer-order__size">{sizeLabel}</p>
        </div>

        {props.kind === 'aluminum' ? (
          <div className="buyer-order__options">
            <p className="buyer-order__legend">Способ установки</p>
            <div className="buyer-choice" role="group" aria-label="Способ установки">
              <button
                type="button"
                className={`buyer-choice__btn${!pit ? ' buyer-choice__btn--on' : ''}`}
                aria-pressed={!pit}
                onClick={() => props.onPit(false)}
              >
                На пол
              </button>
              <button
                type="button"
                className={`buyer-choice__btn${pit ? ' buyer-choice__btn--on' : ''}`}
                aria-pressed={pit}
                onClick={() => props.onPit(true)}
              >
                В приямок
              </button>
            </div>
            <p className="buyer-order__legend">Кант</p>
            <div className="buyer-choice" role="group" aria-label="Кант">
              <button
                type="button"
                className={`buyer-choice__btn${!kant ? ' buyer-choice__btn--on' : ''}`}
                aria-pressed={!kant}
                disabled={pit}
                onClick={() => props.onOuterKant(false)}
              >
                Без канта
              </button>
              <button
                type="button"
                className={`buyer-choice__btn${kant ? ' buyer-choice__btn--on' : ''}`}
                aria-pressed={kant}
                disabled={pit}
                onClick={() => props.onOuterKant(true)}
              >
                С кантом
              </button>
            </div>
            {pit && <p className="buyer-order__hint">При установке в приямок кант не ставится.</p>}
          </div>
        ) : null}

        <BuyerCountStepper value={count} onChange={props.onCarpetCount} />
      </div>

      {priceBlock}
    </Panel>
  );
};
