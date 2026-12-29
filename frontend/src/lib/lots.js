import { haversine } from "./geo";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

// What we can honestly say about a spot. When its sensor has gone quiet, `isAvailable` is only the
// last thing it said, so the spot counts as neither free nor occupied.
export function spotState(spot) {
  if (spot.sensorSilent) return "silent";
  return spot.isAvailable ? "available" : "occupied";
}
export const isFree = (spot) => spotState(spot) === "available";
export const STATE_LABEL = { available: "Available", occupied: "Occupied", silent: "No signal" };

export const distanceFrom = (origin, point) => (origin ? haversine(origin, point) : null);

// Groups individual spots into lots. Lot coordinates are the average of its real spot coordinates.
// `nearestFree` is the closest available spot to `origin` (or the first free one without an origin).
export function groupByLot(spots, origin) {
  const byLot = new Map();
  for (const spot of spots) {
    if (!byLot.has(spot.lotNumber)) byLot.set(spot.lotNumber, []);
    byLot.get(spot.lotNumber).push(spot);
  }

  return [...byLot.entries()]
    .map(([lotNumber, lotSpots]) => {
      const sorted = [...lotSpots].sort((a, b) => collator.compare(a.spotNumber, b.spotNumber));
      const free = sorted.filter(isFree);
      const lat = sorted.reduce((sum, s) => sum + s.lat, 0) / sorted.length;
      const lng = sorted.reduce((sum, s) => sum + s.lng, 0) / sorted.length;

      let nearestFree = free[0] || null;
      if (origin && free.length > 1) {
        nearestFree = free.reduce((best, s) => (haversine(origin, s) < haversine(origin, best) ? s : best));
      }

      return {
        id: lotNumber,
        lotNumber,
        spots: sorted,
        total: sorted.length,
        free: free.length,
        silent: sorted.filter((s) => spotState(s) === "silent").length,
        lat,
        lng,
        distance: distanceFrom(origin, { lat, lng }),
        nearestFree,
      };
    })
    .sort((a, b) => collator.compare(a.lotNumber, b.lotNumber));
}

// filters: { onlyAvailable: boolean, maxDistance: meters | null }
export function filterLots(lots, { onlyAvailable = false, maxDistance = null } = {}) {
  return lots.filter((lot) => {
    if (onlyAvailable && lot.free === 0) return false;
    if (maxDistance != null && lot.distance != null && lot.distance > maxDistance) return false;
    return true;
  });
}

// sort: "nearest" (needs an origin, falls back to lot order) or "free" (most free spots first).
export function sortLots(lots, sort) {
  const copy = [...lots];
  if (sort === "free") {
    return copy.sort((a, b) => b.free - a.free || collator.compare(a.lotNumber, b.lotNumber));
  }
  return copy.sort((a, b) => {
    if (a.distance == null || b.distance == null) return collator.compare(a.lotNumber, b.lotNumber);
    return a.distance - b.distance;
  });
}
