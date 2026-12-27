import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  secondary: "bg-ink text-white hover:bg-ink/90",
  outline: "bg-white text-ink border border-line hover:bg-field",
  ghost: "text-ink-2 hover:bg-field hover:text-ink",
  soft: "bg-brand-tint text-brand-text hover:bg-brand-tint/60",
  danger: "bg-danger text-white hover:bg-danger/90",
};

const SIZES = {
  sm: "h-9 px-4 text-sm gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
};

// `icon` makes a square icon-only button (needs an aria-label). Pass `as={Link}` to render a link.
const ICON_SIZES = {
  sm: "h-9 w-9",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

export function Button({
  as: Tag = "button",
  variant = "primary",
  size = "md",
  icon = false,
  loading = false,
  fullWidth = false,
  disabled = false,
  className = "",
  children,
  ...props
}) {
  const isButton = Tag === "button";
  const shape = icon ? `${ICON_SIZES[size]} rounded-xl justify-center` : `${SIZES[size]} rounded-full`;
  const classes = [
    "inline-flex shrink-0 items-center justify-center font-semibold transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    shape,
    fullWidth ? "w-full" : "",
    className,
  ].join(" ");

  return (
    <Tag
      {...(isButton ? { type: "button", disabled: disabled || loading } : {})}
      aria-busy={loading || undefined}
      className={classes}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </Tag>
  );
}
