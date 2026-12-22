import { Minus, Plus } from 'lucide-react';
import { MAX_CARPET_COUNT, MIN_CARPET_COUNT } from '../../domain/carpetCount';

type Props = {
  value: number;
  onChange: (count: number) => void;
};

export const BuyerCountStepper = ({ value, onChange }: Props) => {
  const count = Math.min(MAX_CARPET_COUNT, Math.max(MIN_CARPET_COUNT, value));

  return (
    <div className="buyer-count">
      <p className="buyer-count__label">Количество ковров</p>
      <div className="buyer-count__stepper" role="group" aria-label="Количество ковров">
        <button
          type="button"
          className="buyer-count__btn"
          onClick={() => onChange(count - 1)}
          disabled={count <= MIN_CARPET_COUNT}
          aria-label="Меньше ковров"
        >
          <Minus size={16} aria-hidden />
        </button>
        <span className="buyer-count__value" aria-live="polite">
          {count}
        </span>
        <button
          type="button"
          className="buyer-count__btn"
          onClick={() => onChange(count + 1)}
          disabled={count >= MAX_CARPET_COUNT}
          aria-label="Больше ковров"
        >
          <Plus size={16} aria-hidden />
        </button>
      </div>
    </div>
  );
};
