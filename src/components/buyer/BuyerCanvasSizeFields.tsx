import { PIT_INSET_MM } from '../../domain/constants';
import {
  MAX_CARPET_LENGTH_MM,
  MAX_CARPET_WIDTH_MM,
  MIN_ORDER_DIMENSION_MM,
} from '../../domain/constants';
import { effectiveCarpetDimension } from '../../domain/pitDimensions';
import type { ProductConfig } from '../../domain/types';
import { NumericMmField } from '../shared/NumericMmField';

type Props = {
  config: ProductConfig;
  onWidthMm: (value: number) => void;
  onLengthMm: (value: number) => void;
};

export const BuyerCanvasSizeFields = ({ config, onWidthMm, onLengthMm }: Props) => (
  <div className="buyer-canvas-sizes buyer-canvas-sizes--bar">
    <label className="buyer-canvas-size buyer-canvas-size--width">
      <span>Ширина</span>
      <NumericMmField
        variant="mm"
        className="buyer-canvas-size__field"
        value={config.orderLengthMm}
        min={MIN_ORDER_DIMENSION_MM}
        max={MAX_CARPET_WIDTH_MM}
        fractionDigits={0}
        aria-label="Ширина, мм"
        onCommit={onWidthMm}
      />
    </label>
    <label className="buyer-canvas-size buyer-canvas-size--length">
      <span>Длина</span>
      <NumericMmField
        variant="mm"
        className="buyer-canvas-size__field"
        value={config.orderWidthMm}
        min={MIN_ORDER_DIMENSION_MM}
        max={MAX_CARPET_LENGTH_MM}
        fractionDigits={0}
        aria-label="Длина, мм"
        onCommit={onLengthMm}
      />
    </label>
  </div>
);

export const BuyerPitNote = ({ config }: { config: ProductConfig }) => {
  if (config.dimensionSource !== 'pit') return null;
  const matWidth = effectiveCarpetDimension(config.orderLengthMm, 'pit');
  const matLength = effectiveCarpetDimension(config.orderWidthMm, 'pit');
  return (
    <p className="buyer-pit-note">
      Указан размер приямка. Ковёр будет меньше на {PIT_INSET_MM} мм по ширине и длине: {matWidth} × {matLength} мм.
    </p>
  );
};
