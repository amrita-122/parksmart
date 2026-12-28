import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { AdvancedMarker, Pin, useMap } from "@vis.gl/react-google-maps";
import { Check, WifiOff, X } from "lucide-react";
import { COLORS } from "../../theme";
import { clusterLots } from "../../lib/cluster";
import { STATE_LABEL, isFree, spotState } from "../../lib/lots";

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const FIT_PADDING = { top: 72, right: 48, bottom: 48, left: 48 };

/* ── Markers ─────────────────────────────────────────────────
   Status is never color alone: free lots say "P 3", full lots say "Full" with an X, and free spots
   carry a check, occupied ones an X, and ones whose sensor went quiet a grey "no signal" icon. Fills are dark enough for white text (4.5:1+). */

function LotPin({ lot, selected }) {
  const open = lot.free > 0;
  let tone = "border-ink-2 bg-white text-ink-2";
  if (selected) tone = "border-white bg-brand-text text-white";
  else if (open) tone = "border-white bg-success-text text-white";

  return (
    <div
      className={`tabular flex h-9 min-w-9 items-center justify-center gap-1 rounded-full border-2 px-2.5 text-sm font-bold shadow-float transition-transform ${tone} ${
        selected ? "scale-110 ring-4 ring-brand/30" : ""
      }`}
    >
      {open ? (
        <>
          <span aria-hidden="true">P</span>
          <span>{lot.free}</span>
        </>
      ) : lot.silent > 0 ? (
        <>
          <WifiOff className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          <span>No signal</span>
        </>
      ) : (
        <>
          <X className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          <span>Full</span>
        </>
      )}
    </div>
  );
}

function ClusterPin({ count, free }) {
  return (
    <div className="tabular flex h-11 min-w-11 flex-col items-center justify-center rounded-full border-2 border-white bg-ink px-2 text-white shadow-float">
      <span className="text-sm font-bold leading-none">{count}</span>
      <span className="text-[10px] leading-tight">{free} free</span>
    </div>
  );
}

function SpotPin({ spot, selected }) {
  if (spotState(spot) === "silent") {
    return (
      <div
        className={`flex items-center justify-center rounded-full border-white bg-muted text-white ${
          selected ? "h-11 w-11 border-[3px] shadow-float ring-4 ring-muted/30" : "h-8 w-8 border-2 shadow-md"
        }`}
      >
        <WifiOff className={selected ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.5} aria-hidden="true" />
      </div>
    );
  }
  if (selected) {
    return (
      <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-white bg-brand-text text-white shadow-float ring-4 ring-brand/30">
        <span className="tabular text-sm font-bold">{spot.spotNumber}</span>
      </div>
    );
  }
  return spot.isAvailable ? (
    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-success-text text-white shadow-md">
      <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
    </div>
  ) : (
    <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink-2 bg-white text-ink-2 shadow-md">
      <X className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
    </div>
  );
}

function UserDot() {
  return (
    <div className="relative flex items-center justify-center">
      <div className="absolute h-9 w-9 rounded-full bg-you opacity-20 motion-safe:animate-ping" />
      <div className="z-10 h-5 w-5 rounded-full border-[3px] border-white bg-you shadow-md" />
    </div>
  );
}

const lotTitle = (lot) =>
  `Lot ${lot.lotNumber}: ${lot.free} of ${lot.total} spots free${lot.silent ? `, ${lot.silent} no signal` : ""}`;

// Re-renders only when lots, zoom or selection change, never on unrelated state.
const LotMarkers = memo(function LotMarkers({ lots, focusedLotId, zoom, onSelectLot, onOpenCluster }) {
  const clusters = useMemo(() => {
    const focused = lots.find((l) => l.id === focusedLotId);
    const rest = clusterLots(
      lots.filter((l) => l !== focused),
      zoom
    );
    return focused ? [{ id: focused.id, lat: focused.lat, lng: focused.lng, items: [focused] }, ...rest] : rest;
  }, [lots, focusedLotId, zoom]);

  return clusters.map((c) => {
    if (c.items.length === 1) {
      const lot = c.items[0];
      const selected = lot.id === focusedLotId;
      return (
        <AdvancedMarker
          key={c.id}
          position={{ lat: lot.lat, lng: lot.lng }}
          title={lotTitle(lot)}
          zIndex={selected ? 30 : 10}
          onClick={() => onSelectLot(lot)}
        >
          <LotPin lot={lot} selected={selected} />
        </AdvancedMarker>
      );
    }
    const free = c.items.reduce((n, l) => n + l.free, 0);
    return (
      <AdvancedMarker
        key={c.id}
        position={{ lat: c.lat, lng: c.lng }}
        title={`${c.items.length} lots, ${free} spots free. Zoom in`}
        zIndex={20}
        onClick={() => onOpenCluster(c.items)}
      >
        <ClusterPin count={c.items.length} free={free} />
      </AdvancedMarker>
    );
  });
});

const SpotMarkers = memo(function SpotMarkers({ spots, selectedSpotId, onSelectSpot }) {
  return spots.map((spot) => {
    const selected = spot._id === selectedSpotId;
    const selectable = isFree(spot) || selected;
    return (
      <AdvancedMarker
        key={spot._id}
        position={{ lat: spot.lat, lng: spot.lng }}
        title={`Spot ${spot.spotNumber}, ${STATE_LABEL[spotState(spot)].toLowerCase()}${selected ? ", selected" : ""}`}
        zIndex={selected ? 50 : 40}
        clickable={selectable}
        onClick={selectable ? () => onSelectSpot(spot) : undefined}
      >
        <SpotPin spot={spot} selected={selected} />
      </AdvancedMarker>
    );
  });
});

/* ── Camera ──────────────────────────────────────────────────
   The camera only moves in response to an explicit request: a `focus` or `fit` object with a fresh id,
   a searched place, or a cluster click. It never follows data updates, so exploring is never undone. */

function boundsOf(points) {
  const bounds = new window.google.maps.LatLngBounds();
  points.forEach((p) => bounds.extend(p));
  return bounds;
}

function Camera({ focus, fit, place, onZoom }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !focus) return;
    const target = { lat: focus.lat, lng: focus.lng };
    if (reducedMotion()) map.setCenter(target);
    else map.panTo(target);
    if ((map.getZoom() ?? 0) < (focus.zoom ?? 16)) map.setZoom(focus.zoom ?? 16);
  }, [map, focus]);

  useEffect(() => {
    if (!map || !fit?.points.length || !window.google) return;
    if (fit.points.length === 1) {
      map.setCenter(fit.points[0]);
      map.setZoom(16);
      return;
    }
    map.fitBounds(boundsOf(fit.points), FIT_PADDING);
    // A tight cluster of points shouldn't zoom in past street level.
    const l = map.addListener("idle", () => {
      if ((map.getZoom() ?? 0) > 17) map.setZoom(17);
      l.remove();
    });
  }, [map, fit]);

  useEffect(() => {
    if (!map || !place) return;
    if (place.viewport) map.fitBounds(place.viewport);
    else {
      map.panTo({ lat: place.lat, lng: place.lng });
      map.setZoom(16);
    }
  }, [map, place]);

  // Report zoom so lot markers can cluster.
  useEffect(() => {
    if (!map) return undefined;
    onZoom(map.getZoom() ?? null);
    const l = map.addListener("zoom_changed", () => onZoom(map.getZoom() ?? null));
    return () => l.remove();
  }, [map, onZoom]);

  return null;
}

// Collapsing the desktop sidebar or resizing the mobile sheet changes the map's box. Re-tell Google the
// size changed and keep the same center so the map doesn't appear to jump.
function ResizeKeeper() {
  const map = useMap();

  useEffect(() => {
    const div = map?.getDiv?.();
    if (!div || typeof ResizeObserver === "undefined") return undefined;
    let frame = 0;
    let center = map.getCenter();
    const l = map.addListener("center_changed", () => {
      if (!frame) center = map.getCenter();
    });
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        window.google.maps.event.trigger(map, "resize");
        if (center) map.setCenter(center);
      });
    });
    ro.observe(div);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      l.remove();
    };
  }, [map]);

  return null;
}

/* ── Everything that lives inside <Map> ──────────────────── */

export function MapLayers({
  lots,
  focusedLotId,
  focusedLotSpots,
  selectedSpot,
  userLocation,
  place,
  focus,
  fit,
  onSelectLot,
  onSelectSpot,
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(null);

  const openCluster = useCallback(
    (items) => {
      if (!map || !window.google) return;
      map.fitBounds(boundsOf(items), FIT_PADDING);
    },
    [map]
  );

  return (
    <>
      <LotMarkers
        lots={lots}
        focusedLotId={focusedLotId}
        zoom={zoom}
        onSelectLot={onSelectLot}
        onOpenCluster={openCluster}
      />

      <SpotMarkers spots={focusedLotSpots} selectedSpotId={selectedSpot?._id} onSelectSpot={onSelectSpot} />

      {place ? (
        <AdvancedMarker position={{ lat: place.lat, lng: place.lng }} title={place.label} zIndex={15}>
          <Pin background={COLORS.ink} glyphColor="#ffffff" borderColor="#ffffff" />
        </AdvancedMarker>
      ) : null}

      {userLocation ? (
        <AdvancedMarker position={userLocation} zIndex={5} clickable={false} title="Your location">
          <UserDot />
        </AdvancedMarker>
      ) : null}

      <Camera focus={focus} fit={fit} place={place} onZoom={setZoom} />
      <ResizeKeeper />
    </>
  );
}
