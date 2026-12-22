import {
  buildVariantSnapshot,
  formatPriceDelta,
  formatPriceRub,
  type VariantSnapshot,
} from '../../domain/projectVariants';
import type { AnyProjectConfig } from '../../domain/types';
import { Button } from '../ui/Button';

type Props = {
  variantA: AnyProjectConfig;
  variantB: AnyProjectConfig;
  onOpen: (projectId: string) => void;
  onClose: () => void;
};

const VariantCard = ({
  snapshot,
  onOpen,
}: {
  snapshot: VariantSnapshot;
  onOpen: () => void;
}) => (
  <article className="variant-card">
    <header className="variant-card__head">
      <span className="variant-card__slot">Вариант {snapshot.slot}</span>
      <span className="variant-card__kind">{snapshot.kindLabel}</span>
    </header>
    <h3 className="variant-card__name">{snapshot.name}</h3>
    <p className="variant-card__size">{snapshot.sizeLabel}</p>
    <p className="variant-card__fill">{snapshot.fillLabel}</p>
    {snapshot.detailLines.length > 0 && (
      <ul className="variant-card__details">
        {snapshot.detailLines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    )}
    <div className="variant-card__price-block">
      <span className="variant-card__price-caption">{snapshot.priceCaption}</span>
      <strong className="variant-card__price">{formatPriceRub(snapshot.price)}</strong>
      {snapshot.priceSecondary != null && (
        <span className="variant-card__price-secondary">
          {snapshot.priceSecondaryCaption}: {formatPriceRub(snapshot.priceSecondary)}
        </span>
      )}
    </div>
    <Button variant="primary" fullWidth onClick={onOpen}>
      Открыть вариант {snapshot.slot}
    </Button>
  </article>
);

export const VariantComparePanel = ({ variantA, variantB, onOpen, onClose }: Props) => {
  const a = buildVariantSnapshot(variantA);
  const b = buildVariantSnapshot(variantB);
  const sameKind = a.kind === b.kind;
  const deltaText = formatPriceDelta(a.price, b.price);
  const secondaryDelta =
    a.priceSecondary != null && b.priceSecondary != null
      ? formatPriceDelta(a.priceSecondary, b.priceSecondary)
      : null;

  return (
    <div className="variant-compare">
      <div className="variant-compare__intro">
        <h3 className="variant-compare__title">Сравнение вариантов</h3>
        <p className="field-hint">
          Слева A, справа B — сохранённые снимки текущего типа изделия. Цены пересчитаны по
          составу каждого варианта.
        </p>
      </div>

      {!sameKind && (
        <p className="inline-warning">Варианты разных типов — цифры только для ориентира.</p>
      )}

      <div className="variant-compare__delta" role="status">
        <span className="variant-compare__delta-label">Разница по цене</span>
        <strong className="variant-compare__delta-value">{deltaText}</strong>
        {secondaryDelta && secondaryDelta !== 'одинаково' && (
          <span className="variant-compare__delta-secondary">Усиленная: {secondaryDelta}</span>
        )}
      </div>

      <div className="variant-compare__cards">
        <VariantCard snapshot={a} onOpen={() => onOpen(a.id)} />
        <VariantCard snapshot={b} onOpen={() => onOpen(b.id)} />
      </div>

      <Button variant="ghost" fullWidth onClick={onClose}>
        Назад к списку проектов
      </Button>
    </div>
  );
};
