import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";

/**
 * Text input from the CarCat Business Figma "Input" component.
 * variant: "grey" sits on white surfaces (cards), "white" sits on grey pages.
 * States: default, hover, focus (floating label + border), filled (label stays up, optional clear button),
 * error (red border + description), disabled.
 */
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "prefix"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  variant?: "grey" | "white";
  prefix?: ReactNode;
  icon?: ReactNode;
  end?: ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
};

export default function Input({ label, value, onChange, variant = "grey", prefix, icon, end, clearable, clearLabel = "Clear", error, inputRef, disabled, placeholder, id, className, ...rest }: Props) {
  const auto = useId();
  const inputId = id || auto;
  const descId = inputId + "-desc";
  const [focus, setFocus] = useState(false);
  const up = focus || value !== "";
  const cls = [
    "ci",
    "ci-" + variant,
    focus && "is-focus",
    value !== "" && "is-filled",
    error && "is-error",
    disabled && "is-disabled",
    className,
  ].filter(Boolean).join(" ");
  return (
    <div className="ci-wrap">
      <div className={cls}>
        {icon && <span className="ci-icon" aria-hidden="true">{icon}</span>}
        <div className={"ci-body" + (up ? " up" : "")}>
          <label htmlFor={inputId} className="ci-label">{label}</label>
          <div className="ci-line">
            {prefix && up && <span className="ci-prefix">{prefix}</span>}
            <input
              {...rest}
              id={inputId}
              ref={inputRef}
              value={value}
              disabled={disabled}
              placeholder={up ? placeholder : ""}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? descId : undefined}
              onFocus={(e) => { setFocus(true); rest.onFocus?.(e); }}
              onBlur={(e) => { setFocus(false); rest.onBlur?.(e); }}
              onChange={(e) => onChange(e.target.value)}
            />
          </div>
        </div>
        {end}
        {clearable && value && !focus && !disabled && (
          <button type="button" className="ci-clear" aria-label={clearLabel} onClick={() => onChange("")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        )}
      </div>
      {error && (
        <p className="ci-desc" id={descId} role="alert">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></svg>
          {error}
        </p>
      )}
    </div>
  );
}
