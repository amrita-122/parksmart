// Greedy pixel-distance clustering for lot markers, so nearby lots merge into one pin when zoomed out.
const TILE = 256;

// Web-mercator world pixel at a zoom level.
function project({ lat, lng }, zoom) {
  const scale = TILE * 2 ** zoom;
  const sin = Math.min(Math.max(Math.sin((lat * Math.PI) / 180), -0.9999), 0.9999);
  return {
    x: ((lng + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

// Returns [{ id, lat, lng, items }]. A cluster of one is just that item. `radius` is in screen pixels.
export function clusterLots(lots, zoom, radius = 48) {
  if (zoom == null || !Number.isFinite(zoom)) return lots.map((l) => ({ id: l.id, lat: l.lat, lng: l.lng, items: [l] }));
  const clusters = [];
  for (const lot of lots) {
    const p = project(lot, zoom);
    const hit = clusters.find((c) => Math.hypot(c.px - p.x, c.py - p.y) <= radius);
    if (hit) {
      hit.items.push(lot);
      const n = hit.items.length;
      hit.lat = hit.items.reduce((s, l) => s + l.lat, 0) / n;
      hit.lng = hit.items.reduce((s, l) => s + l.lng, 0) / n;
    } else {
      clusters.push({ id: lot.id, lat: lot.lat, lng: lot.lng, px: p.x, py: p.y, items: [lot] });
    }
  }
  return clusters.map((c) => ({
    id: c.items.length === 1 ? c.items[0].id : `cluster:${c.items.map((l) => l.id).join("|")}`,
    lat: c.lat,
    lng: c.lng,
    items: c.items,
  }));
}
