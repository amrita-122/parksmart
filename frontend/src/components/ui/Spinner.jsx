import { Loader2 } from "lucide-react";

export function Spinner({ className = "h-5 w-5" }) {
  return <Loader2 className={`animate-spin text-brand ${className}`} aria-hidden="true" />;
}

// Centered loading state for route guards and first loads.
export function PageLoader({ label = "Loading…", fullScreen = false }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 text-sm text-muted ${fullScreen ? "min-h-screen" : "py-20"}`}
    >
      <Spinner className="h-7 w-7" />
      <span>{label}</span>
    </div>
  );
}
