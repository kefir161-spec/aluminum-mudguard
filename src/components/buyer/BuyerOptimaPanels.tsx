import { OPTIMA_MODULE_SRC } from '../../domain/optima/assets';
import { optimaColorFilter } from '../../domain/optima/colorFilter';
import { OPTIMA_COLORS, OPTIMA_COLOR_ORDER } from '../../domain/optima/constants';
import { overallSizeMm } from '../../domain/optima/geometry';
import { moduleTextureRotationDeg, OPTIMA_MODULE_LAYOUTS } from '../../domain/optima/moduleLayout';
import { findKitPreset, OPTIMA_KIT_PRESETS } from '../../domain/optima/presets';
import type { OptimaColorId, OptimaModuleLayout, OptimaProConfig } from '../../domain/optima/types';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';

type PaletteProps = {
  config: OptimaProConfig;
  brushOn: boolean;
  onBrushOn: (enabled: boolean) => void;
  onBrushColor: (color: OptimaColorId) => void;
  onBaseColor: (color: OptimaColorId) => void;
  onKantColor: (color: OptimaColorId) => void;
  onHasKant: (enabled: boolean) => void;
  onModuleLayout: (layout: OptimaModuleLayout) => void;
  onPreset: (id: 'mini' | 'standard' | 'max') => void;
  onClearPaint: () => void;
  onReset: () => void;
};

const PREVIEW_COLS = 4;
const PREVIEW_ROWS = 2;

const colorName = (id: OptimaColorId) => OPTIMA_COLORS[id].name;

const ColorSwatches = ({
  value,
  label,
  onChange,
}: {
  value: OptimaColorId;
  label: string;
  onChange: (color: OptimaColorId) => void;
}) => (
  <div className="optima-palette__swatches" role="radiogroup" aria-label={label}>
    {OPTIMA_COLOR_ORDER.map((id) => {
      const selected = value === id;
      return (
        <button
          key={id}
          type="button"
          role="radio"
          className={`optima-swatch${selected ? ' optima-swatch--active' : ''}`}
          style={{ background: OPTIMA_COLORS[id].hex }}
          title={colorName(id)}
          aria-label={colorName(id)}
          aria-checked={selected}
          onClick={() => onChange(id)}
        />
      );
    })}
  </div>
);

/** Фрагмент ковра из фототекстуры модулей, с той же ориентацией, что на изделии. */
const LayoutPreview = ({ layout, colorId }: { layout: OptimaModuleLayout; colorId: OptimaColorId }) => {
  const filter = optimaColorFilter(colorId);
  return (
    <div className="optima-layout-preview" aria-hidden>
      {Array.from({ length: PREVIEW_ROWS }, (_, row) =>
        Array.from({ length: PREVIEW_COLS }, (_, col) => {
          const rotate = moduleTextureRotationDeg(col, row, layout);
          return (
            <span key={`${col}:${row}`} className="optima-layout-preview__cell">
              <img
                src={OPTIMA_MODULE_SRC}
                alt=""
                draggable={false}
                style={{
                  transform: rotate ? `rotate(${rotate}deg)` : undefined,
                  filter: filter === 'none' ? undefined : filter,
                }}
              />
            </span>
          );
        }),
      )}
    </div>
  );
};

export const BuyerOptimaPalette = ({
  config,
  brushOn,
  onBrushOn,
  onBrushColor,
  onBaseColor,
  onKantColor,
  onHasKant,
  onModuleLayout,
  onPreset,
  onClearPaint,
  onReset,
}: PaletteProps) => {
  const matchedPreset = findKitPreset(config.cols, config.rows);
  const hasCustomPaint = Object.keys(config.moduleColors).length > 0;
  const widthMm = overallSizeMm(config.cols, config.hasKant);
  const lengthMm = overallSizeMm(config.rows, config.hasKant);

  return (
    <Panel className="optima-palette">
      <section className="optima-palette__section" aria-labelledby="optima-size-title">
        <h2 id="optima-size-title" className="optima-palette__title">
          Размер ковра
        </h2>
        <div className="buyer-kit-list" role="group" aria-label="Размер ковра">
          {OPTIMA_KIT_PRESETS.map((preset) => {
            const active = matchedPreset?.id === preset.id;
            const [, size] = preset.name.split(' ');
            return (
              <button
                key={preset.id}
                type="button"
                className={`buyer-kit-choice${active ? ' buyer-kit-choice--active' : ''}`}
                onClick={() => onPreset(preset.id)}
                aria-pressed={active}
              >
                <span className="buyer-kit-choice__name">{preset.shortName}</span>
                <span className="buyer-kit-choice__size">{size} мм</span>
              </button>
            );
          })}
        </div>
        {!matchedPreset && (
          <p className="optima-size-custom" role="status">
            <span>Свой размер</span>
            <span>
              {widthMm} × {lengthMm} мм
            </span>
          </p>
        )}
      </section>

      <section className="optima-palette__section" aria-labelledby="optima-layout-title">
        <h2 id="optima-layout-title" className="optima-palette__title">
          Рисунок укладки
        </h2>
        <div className="optima-layout-grid" role="radiogroup" aria-label="Рисунок укладки">
          {OPTIMA_MODULE_LAYOUTS.map((item) => {
            const selected = config.moduleLayout === item.id;
            const label = item.id === 'diamond' ? 'Ромбовидная' : item.label;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                className={`optima-layout-card${selected ? ' optima-layout-card--active' : ''}`}
                aria-checked={selected}
                onClick={() => onModuleLayout(item.id)}
              >
                <LayoutPreview layout={item.id} colorId={config.baseColor} />
                <span className="optima-layout-card__label">{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="optima-palette__section" aria-labelledby="optima-color-title">
        <h2 id="optima-color-title" className="optima-palette__title">
          Цвета и обрамление
        </h2>

        <div className="optima-palette__field">
          <div className="optima-palette__heading">
            <p className="ui-field-label">Цвет модулей</p>
            <span className="optima-palette__value">{colorName(config.baseColor)}</span>
          </div>
          <ColorSwatches value={config.baseColor} label="Цвет модулей" onChange={onBaseColor} />
        </div>

        <div className="optima-palette__field">
          <p className="ui-field-label">Кант и углы</p>
          <div className="buyer-choice" role="group" aria-label="Кант и углы">
            <button
              type="button"
              className={`buyer-choice__btn${config.hasKant ? ' buyer-choice__btn--on' : ''}`}
              aria-pressed={config.hasKant}
              onClick={() => onHasKant(true)}
            >
              С кантом
            </button>
            <button
              type="button"
              className={`buyer-choice__btn${!config.hasKant ? ' buyer-choice__btn--on' : ''}`}
              aria-pressed={!config.hasKant}
              onClick={() => onHasKant(false)}
            >
              Без канта
            </button>
          </div>
        </div>

        {config.hasKant && (
          <div className="optima-palette__field">
            <div className="optima-palette__heading">
              <p className="ui-field-label">Цвет канта и углов</p>
              <span className="optima-palette__value">{colorName(config.kantColor)}</span>
            </div>
            <ColorSwatches value={config.kantColor} label="Цвет канта и углов" onChange={onKantColor} />
          </div>
        )}
      </section>

      <section className="optima-palette__section optima-palette__section--paint" aria-labelledby="optima-paint-label">
        <div className="optima-paint-row">
          <h2 id="optima-paint-label" className="optima-palette__title">
            Покраска отдельных модулей
          </h2>
          <button
            type="button"
            role="switch"
            className={`optima-switch${brushOn ? ' optima-switch--on' : ''}`}
            aria-checked={brushOn}
            aria-labelledby="optima-paint-label"
            onClick={() => onBrushOn(!brushOn)}
          >
            <span className="optima-switch__thumb" />
          </button>
        </div>
        {brushOn && (
          <div className="optima-palette__field">
            <div className="optima-palette__heading">
              <p className="ui-field-label">Цвет кисти</p>
              <span className="optima-palette__value">{colorName(config.brushColor)}</span>
            </div>
            <ColorSwatches value={config.brushColor} label="Цвет кисти" onChange={onBrushColor} />
            <p className="optima-palette__hint">Выберите цвет и нажмите на модуль</p>
          </div>
        )}
        {hasCustomPaint && (
          <button type="button" className="optima-palette__text-btn" onClick={onClearPaint}>
            Убрать индивидуальную покраску
          </button>
        )}
      </section>

      <Button variant="secondary" fullWidth className="optima-palette__reset" onClick={onReset}>
        Сбросить настройки
      </Button>
    </Panel>
  );
};
