// Illustration + short heading + helpful secondary line + optional action.
export function EmptyState({ illustration: Illustration, title, message, action, className = "" }) {
  return (
    <div className={`flex flex-col items-center px-6 py-10 text-center ${className}`}>
      {Illustration ? <Illustration className="mb-2 h-32 w-auto" /> : null}
      <p className="text-base font-semibold text-brand-text">{title}</p>
      {message ? <p className="mt-1 max-w-xs text-sm text-muted">{message}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
