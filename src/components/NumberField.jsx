import { useEffect, useId, useState } from 'react';
import { toDisplay, fromDisplay, unitLabel } from '../lib/units.js';

/** Format a number for an <input type="number"> (max 4 decimals, no trailing zeros). */
function toText(n, blankZero) {
  if (blankZero && !n) return '';
  return Number.isFinite(n) ? String(+n.toFixed(4)) : '';
}

/**
 * Labeled numeric input. `value` is always IMPERIAL; the field shows and accepts
 * values in the current unit system and converts on the way in/out.
 * Keeps its own text state so partial input like "1." is not clobbered.
 * `prefix` shows a unit before the box (for "$"); `blankZero` shows 0 as an empty
 * box with a placeholder, for optional fields such as prices.
 */
export default function NumberField({
  label,
  value,
  onChange,
  dim = 'none',
  units = 'imperial',
  suffix,
  prefix,
  blankZero = false,
  placeholder,
  min = 0,
  step = 'any',
  hint
}) {
  const id = useId();
  const imperial = Number(value) || 0;
  const [text, setText] = useState(() => toText(toDisplay(imperial, dim, units), blankZero));

  // Resync text when the canonical value or unit system changes externally.
  useEffect(() => {
    const parsed = parseFloat(text);
    const asImperial = Number.isFinite(parsed) ? fromDisplay(parsed, dim, units) : 0;
    if (text.trim() === '' && imperial === 0) return;
    if (Math.abs(asImperial - imperial) > 1e-6) setText(toText(toDisplay(imperial, dim, units), blankZero));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imperial, units, dim]);

  const unit = suffix ?? (prefix ? '' : unitLabel(dim, units));
  const hintId = hint ? `${id}-hint` : undefined;
  const parsed = parseFloat(text);
  const negative = Number.isFinite(parsed) && parsed < min;
  const errId = negative ? `${id}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-unit">
        {prefix ? (
          <span className="unit unit-before" aria-hidden="true">
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={text}
          placeholder={placeholder}
          aria-describedby={describedBy}
          aria-invalid={negative ? 'true' : undefined}
          onChange={(e) => {
            setText(e.target.value);
            const n = parseFloat(e.target.value);
            onChange(Number.isFinite(n) ? fromDisplay(n, dim, units) : 0);
          }}
        />
        {unit ? (
          <span className="unit" aria-hidden="true">
            {unit}
          </span>
        ) : null}
      </div>
      {hint ? (
        <small id={hintId} className="hint">
          {hint}
        </small>
      ) : null}
      {negative ? (
        <small id={errId} className="hint field-error">
          Below zero counts as 0. Enter a positive number.
        </small>
      ) : null}
    </div>
  );
}
