import { useId } from 'react';
import { RangeEndpoints } from '../components/RangeEndpoints';

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Human-readable value, e.g. "3 servers". Also used as aria-valuetext. */
  valueText: string;
  /** Override only when the displayed scale differs from the raw input. */
  minLabel?: string;
  maxLabel?: string;
  onChange: (value: number) => void;
  testId?: string;
}

export function Slider({ label, value, min, max, step = 1, valueText, minLabel, maxLabel, onChange, testId }: SliderProps) {
  const id = useId();
  return (
    <div className="control control--slider">
      <label htmlFor={id}>
        {label}
        <output htmlFor={id} className="control__value">
          {valueText}
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
        data-testid={testId}
      />
      <RangeEndpoints min={minLabel ?? min} max={maxLabel ?? max} />
    </div>
  );
}

export interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  testId?: string;
}

/** A switch built on a native checkbox so keyboard and screen readers work without extra code. */
export function Toggle({ label, checked, onChange, testId }: ToggleProps) {
  const id = useId();
  return (
    <div className="control control--toggle">
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.currentTarget.checked)}
        data-testid={testId}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

export interface ActionButtonProps {
  label: string;
  onClick: () => void;
  tone?: 'danger' | 'neutral' | 'success';
  disabled?: boolean;
  testId?: string;
}

/** Used by "Break the system" panels to trigger a failure or a recovery. */
export function ActionButton({ label, onClick, tone = 'neutral', disabled, testId }: ActionButtonProps) {
  return (
    <button type="button" className={`action-btn action-btn--${tone}`} onClick={onClick} disabled={disabled} data-testid={testId}>
      {label}
    </button>
  );
}

export interface RadioOption<T extends string> {
  value: T;
  label: string;
}

export function RadioGroup<T extends string>({
  legend, name, value, options, onChange,
}: { legend: string; name: string; value: T; options: RadioOption<T>[]; onChange: (value: T) => void }) {
  return (
    <fieldset className="control control--radio">
      <legend>{legend}</legend>
      <div className="control__options">
        {options.map((o) => (
          <label key={o.value} className="control__option">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              data-testid={`${name}-${o.value}`}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
