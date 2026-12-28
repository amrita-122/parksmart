import { CalendarCheck, ChevronDown, Navigation, ParkingSquare } from "lucide-react";
import { Button } from "../ui/Button";
import { IconTile } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { formatDistance } from "../../lib/geo";
import { googleMapsDirectionsUrl } from "../../lib/externalMaps";
import { STATE_LABEL, spotState } from "../../lib/lots";
import { formatRate } from "../../constants";

function SpotButton({ spot, selected, onSelect }) {
  const state = spotState(spot);
  let style = "border-line bg-white text-ink hover:border-brand hover:text-brand-text";
  if (selected) style = "border-brand bg-brand text-white";
  else if (state === "silent") style = "border-dashed border-faint bg-field text-muted";
  else if (state === "occupied") style = "border-transparent bg-field text-faint line-through";

  return (
    <button
      type="button"
      onClick={() => onSelect(spot)}
      disabled={state !== "available" && !selected}
      aria-pressed={selected}
      aria-label={`Spot ${spot.spotNumber}, ${STATE_LABEL[state].toLowerCase()}`}
      className={`tabular h-11 rounded-xl border text-sm font-semibold transition-colors disabled:cursor-not-allowed ${style}`}
    >
      {spot.spotNumber}
    </button>
  );
}

// One parking lot: live free count, distance and rate, with its individual spots on expand.
export function LotCard({
  lot,
  focused,
  expanded,
  selectedSpotId,
  isClosest,
  onSelect,
  onToggle,
  onSelectSpot,
  onReserveSpot,
}) {
  const pct = lot.total ? Math.round((lot.free / lot.total) * 100) : 0;
  const panelId = `lot-${lot.id}-spots`;
  const best = lot.nearestFree;

  return (
    <li
      className={`rounded-2xl border bg-white transition-colors ${
        focused ? "border-brand/60 shadow-soft" : "border-line"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={focused ? "true" : undefined}
        className="flex w-full items-center gap-3 rounded-t-2xl p-3.5 text-left hover:bg-page/60"
      >
        <IconTile icon={ParkingSquare} tone={lot.free ? "brand" : "neutral"} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-ink">Lot {lot.lotNumber}</span>
            {isClosest ? (
              <Badge tone="brand" dot={false}>
                Closest free
              </Badge>
            ) : null}
          </span>
          <span className="mt-0.5 block text-xs text-muted">
            {lot.distance != null ? `${formatDistance(lot.distance)} away · ` : ""}
            {formatRate()}
            {best ? ` · nearest free: spot ${best.spotNumber}` : ""}
            {lot.silent ? ` · ${lot.silent} no signal` : ""}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="tabular block text-lg font-bold leading-none text-ink">{lot.free}</span>
          <span className="text-[11px] text-muted">of {lot.total} free</span>
        </span>
      </button>

      <div className="mx-3.5 h-1 overflow-hidden rounded-full bg-field" aria-hidden="true">
        <div className="h-full rounded-full bg-success transition-[width]" style={{ width: `${pct}%` }} />
      </div>

      {best ? (
        <div className="mt-3 grid grid-cols-2 gap-2 px-3.5">
          <Button
            as="a"
            variant="soft"
            href={googleMapsDirectionsUrl(best)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Navigate to lot ${lot.lotNumber}, spot ${best.spotNumber} in Google Maps (opens in a new tab)`}
          >
            <Navigation className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Navigate
          </Button>
          <Button
            variant="outline"
            onClick={() => onReserveSpot(best)}
            aria-label={`Reserve lot ${lot.lotNumber}, spot ${best.spotNumber}`}
          >
            <CalendarCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Reserve
          </Button>
        </div>
      ) : (
        <p className="mt-3 px-3.5 text-xs font-medium text-ink-2">No free spots right now</p>
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="mt-3 flex min-h-11 w-full items-center justify-between rounded-b-2xl border-t border-line px-3.5 py-2.5 text-xs font-semibold text-ink-2 hover:bg-page/60"
      >
        {expanded ? "Hide spots" : "Choose a spot"}
        <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {expanded ? (
        <ul id={panelId} className="grid grid-cols-4 gap-2 px-3.5 pb-3.5 sm:grid-cols-5">
          {lot.spots.map((spot) => (
            <li key={spot._id} className="contents">
              <SpotButton spot={spot} selected={spot._id === selectedSpotId} onSelect={onSelectSpot} />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
