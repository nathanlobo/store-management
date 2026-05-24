import { useId, useState } from 'react';

function FloatingField({
  as = 'input',
  label,
  value,
  onChange,
  children,
  rightSlot = null,
  wrapperClassName = '',
  fieldClassName = '',
  labelClassName = '',
  className = '',
  id,
  ...rest
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const [focused, setFocused] = useState(false);
  const hasValue = value !== undefined && value !== null && String(value).length > 0;
  const floatLabel = focused || hasValue;

  const baseFieldClass =
    'peer w-full rounded-md border border-neonCyan/40 bg-[#091018] px-3 text-base text-cyan-100 outline-none transition focus:border-neonCyan focus:shadow-[0_0_15px_rgba(0,240,255,0.45)]';

  const baseLabelClass =
    'pointer-events-none absolute left-3 z-10 px-1 text-neonCyan transition-all duration-200 bg-[#091018]';

  const labelStateClass = floatLabel
    ? 'top-0 -translate-y-1/2 text-[0.7rem] uppercase tracking-[0.3em]'
    : 'top-1/2 -translate-y-1/2 text-sm uppercase tracking-widest';

  const fieldProps = {
    id: fieldId,
    value,
    onChange,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    className: `${baseFieldClass} ${as === 'select' ? 'appearance-none py-3 pr-10' : 'py-3'} ${fieldClassName}`.trim(),
    ...rest
  };

  return (
    <div className={`relative ${wrapperClassName}`.trim()}>
      <label htmlFor={fieldId} className={`${baseLabelClass} ${labelStateClass} ${labelClassName}`.trim()}>
        {label}
      </label>

      {as === 'select' ? <select {...fieldProps}>{children}</select> : <input {...fieldProps} />}

      {rightSlot ? <div className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</div> : null}
    </div>
  );
}

export default FloatingField;