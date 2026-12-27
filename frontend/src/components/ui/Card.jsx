export function Card({ as = "div", padded = true, className = "", children, ...props }) {
  const Tag = as;
  return (
    <Tag
      className={`rounded-2xl border border-line bg-card shadow-soft ${padded ? "p-5" : ""} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

// Small coral-tint rounded square holding an icon. Used in lists, stat cards and empty states.
export function IconTile({ icon, tone = "brand", className = "" }) {
  const Icon = icon;
  const tones = {
    brand: "bg-brand-tint text-brand-text",
    neutral: "bg-field text-ink-2",
    success: "bg-success-tint text-success-text",
  };
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]} ${className}`}>
      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
}
