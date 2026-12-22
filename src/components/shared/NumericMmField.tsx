import { useState } from 'react';
import { formatMmInput } from '../../domain/numbers';

export type MmClampInfo = {
  attempted: number;
  applied: number;
  bound: 'min' | 'max';
};

type Props = {
  value: number;
  onCommit: (value: number) => void;
  /** null — ввод в пределах; иначе значение приведено к min/max. */
  onClamped?: (info: MmClampInfo | null) => void;
  min?: number;
  max?: number;
  fractionDigits?: number;
  disabled?: boolean;
  className?: string;
  variant?: 'default' | 'mm';
  id?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
};

const parseDraft = (raw: string): number | null => {
  const normalized = raw.trim().replace(',', '.');
  if (normalized === '' || normalized === '-' || normalized === '.') return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};

const clampValue = (value: number, min?: number, max?: number): { value: number; bound?: 'min' | 'max' } => {
  if (min !== undefined && value < min) return { value: min, bound: 'min' };
  if (max !== undefined && value > max) return { value: max, bound: 'max' };
  return { value };
};

export const NumericMmField = ({
  value,
  onCommit,
  onClamped,
  min,
  max,
  fractionDigits = 0,
  disabled = false,
  className = 'field-full',
  variant = 'default',
  id,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
}: Props) => {
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const formattedValue = String(formatMmInput(value, fractionDigits));

  const commit = (raw: string) => {
    const parsed = parseDraft(raw);
    if (parsed === null) {
      setDraft(formattedValue);
      return;
    }
    const rounded =
      fractionDigits === 0 ? Math.round(parsed) : formatMmInput(parsed, fractionDigits);
    const { value: next, bound } = clampValue(rounded, min, max);
    onClamped?.(bound ? { attempted: rounded, applied: next, bound } : null);
    onCommit(next);
  };

  const inputProps = {
    id,
    type: 'text' as const,
    inputMode: 'decimal' as const,
    disabled,
    'aria-label': ariaLabel,
    'aria-invalid': ariaInvalid,
    value: focused ? draft : formattedValue,
    onFocus: () => {
      setFocused(true);
      setDraft(formattedValue);
    },
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
    onBlur: () => {
      setFocused(false);
      commit(draft);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') event.currentTarget.blur();
    },
  };

  if (variant === 'mm') {
    return (
      <div className={`ui-mm-field ${className}`}>
        <input className="ui-mm-field__input" {...inputProps} />
        <span className="ui-mm-field__unit">мм</span>
      </div>
    );
  }

  return <input className={className} {...inputProps} />;
};
