import { OPTIMA_COLORS, OPTIMA_COLOR_ORDER } from '../../domain/optima/constants';
import { OPTIMA_KIT_PRESETS } from '../../domain/optima/presets';
import type { OptimaColorId, OptimaProConfig } from '../../domain/optima/types';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';
import { SectionHeader } from '../ui/SectionHeader';

type Props = {
  config: OptimaProConfig;
  onBrushColor: (color: OptimaColorId) => void;
  onBaseColor: (color: OptimaColorId) => void;
  onKantColor: (color: OptimaColorId) => void;
  onPreset: (id: 'mini' | 'standard' | 'max') => void;
  onClearPaint: () => void;
};

export const OptimaPalette = ({
  config,
  onBrushColor,
  onBaseColor,
  onKantColor,
  onPreset,
  onClearPaint,
}: Props) => (
  <Panel className="optima-palette">
    <SectionHeader title="Optima Pro" subtitle="Модули 150×150, кисть по ячейкам" />

    <div className="optima-palette__block">
      <p className="ui-field-label">Пресеты</p>
      <div className="optima-palette__presets">
        {OPTIMA_KIT_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            size="sm"
            variant={
              config.hasKant && config.cols === preset.cols && config.rows === preset.rows
                ? 'primary'
                : 'secondary'
            }
            onClick={() => onPreset(preset.id)}
          >
            {preset.name}
          </Button>
        ))}
      </div>
    </div>

    <div className="optima-palette__block">
      <p className="ui-field-label">Базовый цвет модулей</p>
      <div className="optima-palette__swatches" role="listbox" aria-label="Базовый цвет">
        {OPTIMA_COLOR_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={`optima-swatch${config.baseColor === id ? ' optima-swatch--active' : ''}`}
            style={{ background: OPTIMA_COLORS[id].hex }}
            title={OPTIMA_COLORS[id].ral}
            aria-label={OPTIMA_COLORS[id].ral}
            aria-selected={config.baseColor === id}
            onClick={() => onBaseColor(id)}
          />
        ))}
      </div>
    </div>

    <div className="optima-palette__block">
      <p className="ui-field-label">Цвет канта и углов</p>
      <div className="optima-palette__swatches" role="listbox" aria-label="Цвет канта">
        {OPTIMA_COLOR_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={`optima-swatch${config.kantColor === id ? ' optima-swatch--active' : ''}`}
            style={{ background: OPTIMA_COLORS[id].hex }}
            title={OPTIMA_COLORS[id].ral}
            aria-label={`Кант ${OPTIMA_COLORS[id].ral}`}
            aria-selected={config.kantColor === id}
            onClick={() => onKantColor(id)}
            disabled={!config.hasKant}
          />
        ))}
      </div>
    </div>

    <div className="optima-palette__block optima-palette__block--brush">
      <p className="ui-field-label">Кисть (покраска ячеек)</p>
      <div className="optima-palette__swatches" role="listbox" aria-label="Цвет кисти">
        {OPTIMA_COLOR_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={`optima-swatch${config.brushColor === id ? ' optima-swatch--active' : ''}`}
            style={{ background: OPTIMA_COLORS[id].hex }}
            title={OPTIMA_COLORS[id].ral}
            aria-label={`Кисть ${OPTIMA_COLORS[id].ral}`}
            aria-selected={config.brushColor === id}
            onClick={() => onBrushColor(id)}
          />
        ))}
      </div>
      <Button size="sm" variant="ghost" onClick={onClearPaint} className="optima-palette__clear">
        Сбросить покраску
      </Button>
    </div>
  </Panel>
);
