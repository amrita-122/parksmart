import { LocateFixed, X } from "lucide-react";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { EmptyListIllustration } from "../ui/illustrations";
import { FilterBar } from "./FilterBar";
import { LotCard } from "./LotCard";

function LotSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-line bg-white p-3.5" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-field" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-24 rounded bg-field" />
          <div className="h-3 w-32 rounded bg-field" />
        </div>
        <div className="h-8 w-10 rounded bg-field" />
      </div>
    </div>
  );
}

// Browse lots near you or a searched place. Layout-agnostic: the desktop side panel and the mobile
// bottom sheet both render this. `card` is the selected-spot card; `compact` is the sheet's peek state.
export function DiscoveryPanel({
  searchSlot,
  lots,
  totalLots,
  totalFree,
  status,
  onRetry,
  filters,
  onFiltersChange,
  hasOrigin,
  place,
  onClearPlace,
  locationStatus,
  onRequestLocation,
  focusedLotId,
  expandedLotId,
  selectedSpotId,
  closestLotId,
  onSelectLot,
  onToggleLot,
  onSelectSpot,
  onReserveSpot,
  card,
  cardOnTop = false,
  compact = false,
}) {
  const showHeader = !(compact && card);
  const showBrowse = !compact;

  const header = showHeader ? (
    <div className="shrink-0 px-5 pb-3 pt-4 lg:pt-5">
      <h1 className="text-xl font-bold tracking-tight text-ink">Find parking</h1>
      <p className="mt-0.5 text-sm text-muted">Find a spot, reserve it, and get there.</p>
      {searchSlot ? <div className="mt-3">{searchSlot}</div> : null}
    </div>
  ) : null;

  let originNote = null;
  if (place) {
    originNote = (
      <span className="flex min-w-0 items-center gap-1">
        <span className="truncate">Near {place.label}</span>
        <button
          type="button"
          onClick={onClearPlace}
          aria-label="Clear searched place"
          className="rounded-full p-0.5 text-faint hover:text-ink"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </span>
    );
  } else if (hasOrigin) {
    originNote = <span>Distances from your location</span>;
  } else if (locationStatus === "loading") {
    originNote = <span>Finding your location…</span>;
  } else {
    originNote = (
      <button
        type="button"
        onClick={onRequestLocation}
        className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline"
      >
        <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
        {locationStatus === "denied" ? "Location is off. Try again" : "Use my location for distances"}
      </button>
    );
  }

  const browse = showBrowse ? (
    <>
      <div className="shrink-0 px-5 pb-3">
        <FilterBar filters={filters} onChange={onFiltersChange} hasOrigin={hasOrigin} />
        <div className="mt-2.5 flex items-center justify-between gap-3 text-xs text-muted">
          <span className="min-w-0">{originNote}</span>
          {status === "ready" ? (
            <span className="tabular shrink-0" aria-live="polite">
              {lots.length} {lots.length === 1 ? "lot" : "lots"} · {totalFree} {totalFree === 1 ? "spot" : "spots"} free
            </span>
          ) : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
        {status === "loading" ? (
          <div className="space-y-3" role="status" aria-label="Loading parking lots">
            <LotSkeleton />
            <LotSkeleton />
            <LotSkeleton />
          </div>
        ) : status === "error" ? (
          <EmptyState
            illustration={EmptyListIllustration}
            title="Couldn't load parking"
            message="Check your connection and try again."
            action={
              <Button size="sm" onClick={onRetry}>
                Try again
              </Button>
            }
          />
        ) : lots.length === 0 ? (
          <EmptyState
            illustration={EmptyListIllustration}
            title={totalLots === 0 ? "No parking lots yet" : "No lots match"}
            message={
              totalLots === 0
                ? "Parking lots will show up here once they're added."
                : filters.onlyAvailable
                  ? "Every lot nearby is full right now. Show all lots to see them anyway."
                  : "Try a wider distance."
            }
            action={
              totalLots === 0 ? null : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onFiltersChange({ ...filters, onlyAvailable: false, maxDistance: null })}
                >
                  Show all lots
                </Button>
              )
            }
          />
        ) : (
          <ul className="space-y-3" aria-label="Parking lots">
            {lots.map((lot) => (
              <LotCard
                key={lot.id}
                lot={lot}
                focused={lot.id === focusedLotId}
                expanded={lot.id === expandedLotId}
                selectedSpotId={selectedSpotId}
                isClosest={lot.id === closestLotId}
                onSelect={() => onSelectLot(lot)}
                onToggle={() => onToggleLot(lot)}
                onSelectSpot={onSelectSpot}
                onReserveSpot={onReserveSpot}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  ) : null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {cardOnTop ? card : null}
      {header}
      {browse}
      {cardOnTop ? null : card}
    </div>
  );
}
