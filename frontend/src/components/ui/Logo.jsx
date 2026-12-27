export function LogoMark({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#EB4A41" />
      <path d="M32 12c-8.800 0-16 6.900-16 15.400C16 38.500 32 53 32 53s16-14.500 16-25.600C48 18.900 40.800 12 32 12z" fill="#fff" />
      <path d="M27.500 33V21.500h6a4.500 4.500 0 0 1 0 9h-6" stroke="#EB4A41" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="text-lg font-bold tracking-tight text-ink">
        Park<span className="text-brand-text">Smart</span>
      </span>
    </span>
  );
}
