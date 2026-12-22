import { Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { layoutPresets, PRESET_GROUP_LABEL, type LayoutPresetGroup } from '../../domain/presets';
import { BuyerPatternPreview } from './BuyerPatternPreview';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';
import { SectionHeader } from '../ui/SectionHeader';

type Props = {
  selectedPatternKey?: string;
  onApply: (presetId: string) => void;
  onReset: () => void;
};

const GROUPS: LayoutPresetGroup[] = ['single', 'pair', 'triple'];

const selectedPreset = (patternKey?: string) =>
  layoutPresets.find((preset) => preset.pattern.join('-') === patternKey);

export const BuyerPresetPanel = ({ selectedPatternKey, onApply, onReset }: Props) => {
  const selected = selectedPreset(selectedPatternKey);
  const selectedGroup = selected?.group;
  const [openGroup, setOpenGroup] = useState<LayoutPresetGroup | null>(selectedGroup ?? 'pair');

  // Выбор может смениться и вне панели (Ctrl+Z) — тогда раскрываем его группу.
  const [shownGroup, setShownGroup] = useState(selectedGroup);
  if (selectedGroup !== shownGroup) {
    setShownGroup(selectedGroup);
    if (selectedGroup) setOpenGroup(selectedGroup);
  }

  return (
    <Panel className="buyer-preset-panel">
      <SectionHeader title="Комплектация" />
      <div className="buyer-preset-scroll">
        {GROUPS.map((group) => {
          const open = openGroup === group;
          const items = layoutPresets.filter((preset) => preset.group === group);
          const collapsedChoice = !open && selectedGroup === group ? selected?.name : undefined;
          return (
            <section key={group} className="buyer-preset-group">
              <button
                type="button"
                className="buyer-preset-group__toggle"
                aria-expanded={open}
                onClick={() => setOpenGroup((current) => (current === group ? null : group))}
              >
                <span className="buyer-preset-group__label">
                  <span>{PRESET_GROUP_LABEL[group]}</span>
                  {collapsedChoice && <span className="buyer-preset-group__choice">{collapsedChoice}</span>}
                </span>
                <span className="buyer-preset-group__meta">{items.length}</span>
                <ChevronDown
                  size={16}
                  aria-hidden
                  className={`buyer-preset-group__chevron${open ? ' buyer-preset-group__chevron--open' : ''}`}
                />
              </button>
              <div className={`buyer-preset-disclosure${open ? ' buyer-preset-disclosure--open' : ''}`}>
                <div className="buyer-preset-disclosure__inner" inert={!open}>
                  <div className="buyer-preset-list">
                    {items.map((preset) => {
                      const key = preset.pattern.join('-');
                      const active = selectedPatternKey === key;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          className={`buyer-preset-card${active ? ' buyer-preset-card--active' : ''}`}
                          onClick={() => onApply(preset.id)}
                          aria-pressed={active}
                          aria-label={preset.name}
                          title={preset.name}
                        >
                          <BuyerPatternPreview pattern={preset.pattern} />
                          <span className="buyer-preset-card__name">{preset.name}</span>
                          {active && <Check size={16} aria-hidden className="buyer-preset-card__check" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <Button variant="secondary" fullWidth className="buyer-preset-panel__reset" onClick={onReset}>
        Сбросить настройки
      </Button>
    </Panel>
  );
};
