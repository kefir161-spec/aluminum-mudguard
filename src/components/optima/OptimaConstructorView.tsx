import { optimaBrushCursorCss } from '../../domain/optima/assets';
import type { OptimaProConfig } from '../../domain/optima/types';
import { OptimaTopView } from '../../renderers/optima/OptimaTopView';

type Props = {
  config: OptimaProConfig;
  onPaintCell: (col: number, row: number) => void;
};

export const OptimaConstructorView = ({ config, onPaintCell }: Props) => (
  <div
    className="constructor-view-root optima-constructor"
    style={{ ['--optima-brush-cursor' as string]: optimaBrushCursorCss() }}
  >
    <div className="constructor-view constructor-view--static">
      <div className="constructor-canvas optima-constructor__canvas optima-constructor__canvas--brush">
        <div className="optima-top-view-frame">
          <OptimaTopView config={config} onPaintCell={onPaintCell} />
        </div>
      </div>
    </div>
    <p className="optima-constructor__hint">
      Кисть слева — клик или протяжка по модулям
    </p>
  </div>
);
