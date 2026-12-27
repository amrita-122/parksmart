// Colors that must be plain hex strings (Google Maps symbols, Recharts) and so can't use Tailwind classes.
// Keep in sync with tailwind.config.cjs.
export const COLORS = {
  brand: "#EB4A41",
  ink: "#1F2430",
  muted: "#6B7280",
  line: "#ECEEF2",
  available: "#10B981",
  occupied: "#94A3B8",
  warning: "#F59E0B",
  you: "#2F5BEA", // your-location dot: blue so it stays distinct from the coral brand
};

// Restrained chart palette: coral first, then neutrals and the status colors.
export const CHART_COLORS = [COLORS.brand, COLORS.ink, COLORS.occupied, COLORS.available, COLORS.warning];
