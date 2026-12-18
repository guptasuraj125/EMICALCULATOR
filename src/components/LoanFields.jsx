import { LIMITS, validateLoanInputs } from '../lib/emi';

const fields = [
  { key: 'amount', label: 'Loan amount', unit: '₹', min: LIMITS.amount.min, max: LIMITS.amount.max, step: LIMITS.amount.step },
  { key: 'rate', label: 'Interest rate', unit: '% p.a.', min: LIMITS.rate.min, max: LIMITS.rate.max, step: LIMITS.rate.step },
  { key: 'years', label: 'Tenure', unit: 'years', min: LIMITS.years.min, max: LIMITS.years.max, step: LIMITS.years.step },
];

export function LoanFields({ value, onChange, prefix, presets = true }) {
  const { values, errors } = validateLoanInputs(value);
  const update = (key, next) => onChange(current => ({ ...current, [key]: String(next) }));
  return <div className="loan-fields">{fields.map(field => {
    const id = `${prefix}-${field.key}`;
    const sliderMax = field.key === 'amount' ? LIMITS.amount.sliderMax : field.max;
    const number = values[field.key];
    const sliderValue = Number.isFinite(number) ? Math.min(sliderMax, Math.max(field.min, number)) : field.min;
    return <div className="loan-field" key={field.key}>
      <div className="field-label-row"><label htmlFor={id}>{field.label}</label><span>{field.key === 'amount' ? 'INR' : field.unit}</span></div>
      <div className={`number-control${errors[field.key] ? ' has-error' : ''}`}><input id={id} inputMode="decimal" value={value[field.key]} aria-invalid={Boolean(errors[field.key])} aria-describedby={`${id}-error`} onChange={event => update(field.key, event.target.value)} /><span>{field.unit}</span></div>
      <input className="loan-range" type="range" aria-label={`${field.label} slider`} min={field.min} max={sliderMax} step={field.step} value={sliderValue} onChange={event => update(field.key, event.target.value)} />
      {field.key === 'amount' && number > sliderMax && <small className="range-cap">Slider ends at ₹1 crore. Your amount is unchanged.</small>}
      <small id={`${id}-error`} className="field-error" aria-live="polite" role={errors[field.key] ? 'alert' : undefined}>{errors[field.key] || ''}</small>
    </div>;
  })}
    {presets && <div className="preset-row"><span>Quick amount</span>{[[100000,'₹1L'],[500000,'₹5L'],[1000000,'₹10L'],[2000000,'₹20L']].map(([amount,label]) => <button type="button" key={amount} aria-pressed={values.amount === amount} onClick={() => update('amount', amount)}>{label}</button>)}</div>}
    {presets && <div className="preset-row tenure-presets"><span>Tenure</span>{[1,3,5,7].map(years => <button type="button" key={years} aria-pressed={values.years === years} onClick={() => update('years', years)}>{years}y</button>)}</div>}
  </div>;
}
