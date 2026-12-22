import { layoutPresets } from '../../domain/presets';
import { AccordionSection } from '../ui/AccordionSection';
import { Button } from '../ui/Button';
import { PresetPatternMarkers } from './PresetPatternMarkers';

type Props = {
  onApply: (presetId: string) => void;
};

export const PresetPanel = ({ onApply }: Props) => (
  <div className="preset-panel-embedded">
    <AccordionSection title="Готовые комбинации" defaultOpen={false}>
      <div className="preset-list">
        {layoutPresets.map((preset) => (
          <div key={preset.id} className="preset-card">
            <div className="preset-card__header">
              <strong className="preset-card__name">{preset.name}</strong>
              <PresetPatternMarkers pattern={preset.pattern} />
            </div>
            <p className="preset-card__desc">{preset.description}</p>
            <Button variant="secondary" size="sm" fullWidth onClick={() => onApply(preset.id)}>
              Применить
            </Button>
          </div>
        ))}
      </div>
    </AccordionSection>
  </div>
);
