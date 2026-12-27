import { useId } from "react";
import { ChevronDown } from "lucide-react";

const CONTROL =
  "w-full h-11 rounded-xl border bg-field px-3.5 text-sm text-ink placeholder:text-faint " +
  "transition focus:bg-white focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60";

function Shell({ id, label, hint, error, className, children }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-danger-text">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function controlClasses(error, extra) {
  const tone = error
    ? "border-danger/60 focus:border-danger focus:ring-danger/15"
    : "border-transparent focus:border-brand focus:ring-brand/15";
  return `${CONTROL} ${tone} ${extra}`;
}

function describedBy(id, error, hint) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

// Text-like input with a label, optional leading icon, hint and inline error.
export function Field({ label, hint, error, icon: Icon, className = "", inputClassName = "", id, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <Shell id={inputId} label={label} hint={hint} error={error} className={className}>
      <div className="relative">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden="true" />
        ) : null}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(inputId, error, hint)}
          className={controlClasses(error, `${Icon ? "pl-10" : ""} ${inputClassName}`)}
          {...props}
        />
      </div>
    </Shell>
  );
}

export function SelectField({ label, hint, error, className = "", id, children, ...props }) {
  const autoId = useId();
  const selectId = id || autoId;
  return (
    <Shell id={selectId} label={label} hint={hint} error={error} className={className}>
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(selectId, error, hint)}
          className={controlClasses(error, "appearance-none pr-10")}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden="true" />
      </div>
    </Shell>
  );
}
