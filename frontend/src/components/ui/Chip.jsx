// Toggle-style filter chip. Use `active` with aria-pressed semantics.
export function Chip({ active = false, className = "", children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={
        "inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-semibold transition-colors " +
        "disabled:cursor-not-allowed disabled:opacity-50 " +
        (active
          ? "border-ink bg-ink text-white"
          : "border-line bg-white text-ink-2 hover:bg-field hover:text-ink") +
        ` ${className}`
      }
      {...props}
    >
      {children}
    </button>
  );
}
