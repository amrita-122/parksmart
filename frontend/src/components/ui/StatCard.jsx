import { Card, IconTile } from "./Card";

// Neutral card: compact label, strong number, accent only on the icon tile.
export function StatCard({ icon, label, value, hint }) {
  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        <p className="tabular mt-1.5 truncate text-3xl font-bold tracking-tight text-ink">{value}</p>
        {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      </div>
      <IconTile icon={icon} />
    </Card>
  );
}
