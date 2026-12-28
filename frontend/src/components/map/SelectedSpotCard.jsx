import { CalendarCheck, Navigation, Tag, TriangleAlert, WifiOff, X } from "lucide-react";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { formatDistance } from "../../lib/geo";
import { STATE_LABEL, spotState } from "../../lib/lots";
import { formatRate } from "../../constants";

const fmtTime = (d) => new Date(d).toLocaleTimeString([], { timeStyle: "medium" });

function Metric({ icon, children }) {
  const Icon = icon;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="h-4 w-4 text-faint" strokeWidth={1.75} aria-hidden="true" />
      {children}
    </span>
  );
}

// Essentials for the chosen spot plus the two obvious actions. The spot comes from live data, so
// availability changes show up here immediately. Navigate is a plain link: nothing opens until it is tapped.
export function SelectedSpotCard({ spot, distance, mapsUrl, hasAlternative, justTaken, onReserve, onPickAnother, onClose }) {
  const state = spotState(spot);
  const available = state === "available";
  const silent = state === "silent";
  let problem = justTaken ? "This spot was just taken." : "This spot is occupied.";
  if (silent) {
    problem = "This spot's sensor stopped responding, so we can't tell if it's free.";
    if (spot.sensorLastSeen) problem += ` Last heard from at ${fmtTime(spot.sensorLastSeen)}.`;
  }
  const AlertIcon = silent ? WifiOff : TriangleAlert;
  const label = `Lot ${spot.lotNumber}, Spot ${spot.spotNumber}`;

  return (
    <section
      aria-label="Selected parking spot"
      className="shrink-0 border-b border-line bg-white p-4 lg:border-b-0 lg:border-t lg:shadow-[0_-8px_24px_rgba(31,36,48,0.06)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-text">Selected spot</p>
          <h2 className="mt-0.5 truncate text-lg font-bold leading-tight text-ink">
            Lot {spot.lotNumber} · Spot {spot.spotNumber}
          </h2>
        </div>
        <Button variant="ghost" size="sm" icon aria-label="Clear selection" onClick={onClose} className="-mr-1 -mt-1 !h-11 !w-11">
          <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </Button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-2">
        <Badge tone={available ? "success" : "neutral"}>{STATE_LABEL[state]}</Badge>
        {distance != null ? <Metric icon={Navigation}>{formatDistance(distance)} away</Metric> : null}
        <Metric icon={Tag}>{formatRate()}</Metric>
      </div>

      {!available ? (
        <div
          role="alert"
          className={`mt-3 flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm ${
            silent ? "bg-field text-ink-2" : "bg-warning-tint text-warning-text"
          }`}
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-medium">{problem}</p>
            {hasAlternative ? (
              <button type="button" onClick={onPickAnother} className="mt-0.5 min-h-8 font-semibold underline">
                Pick another spot in this lot
              </button>
            ) : (
              <p className="mt-0.5">No other free spots in this lot.</p>
            )}
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {available ? (
          <Button
            as="a"
            size="lg"
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Navigate to ${label} in Google Maps (opens in a new tab)`}
          >
            <Navigation className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            Navigate
          </Button>
        ) : null}
        <Button size="lg" variant={available ? "secondary" : "outline"} onClick={onReserve} disabled={!available} className={available ? "" : "col-span-2"}>
          <CalendarCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          {available ? "Reserve" : "Unavailable"}
        </Button>
      </div>
    </section>
  );
}
