const TONES = {
  success: { box: "bg-success-tint text-success-text", dot: "bg-success" },
  neutral: { box: "bg-field text-ink-2", dot: "bg-faint" },
  warning: { box: "bg-warning-tint text-warning-text", dot: "bg-warning" },
  danger: { box: "bg-danger-tint text-danger-text", dot: "bg-danger" },
  brand: { box: "bg-brand-tint text-brand-text", dot: "bg-brand" },
};

export function Badge({ tone = "neutral", dot = true, className = "", children }) {
  const t = TONES[tone] || TONES.neutral;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${t.box} ${className}`}>
      {dot ? <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
