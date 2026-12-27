import { describe, it, expect } from "vitest";
import { groupByLot, filterLots, sortLots } from "./lots";

const spot = (lotNumber, spotNumber, isAvailable, lat, lng) => ({
  _id: `${lotNumber}-${spotNumber}`,
  lotNumber,
  spotNumber,
  isAvailable,
  lat,
  lng,
});

const SPOTS = [
  spot("A", "10", true, 49.0, -122.0),
  spot("A", "2", false, 49.0002, -122.0),
  spot("B", "1", false, 49.01, -122.0),
  spot("B", "2", false, 49.01, -122.0),
  spot("C", "1", true, 49.002, -122.0),
  spot("C", "2", true, 49.0021, -122.0),
];
const ORIGIN = { lat: 49.0, lng: -122.0 };

describe("groupByLot", () => {
  const lots = groupByLot(SPOTS, ORIGIN);

  it("groups spots and counts availability", () => {
    expect(lots.map((l) => [l.lotNumber, l.free, l.total])).toEqual([
      ["A", 1, 2],
      ["B", 0, 2],
      ["C", 2, 2],
    ]);
  });

  it("sorts spots within a lot naturally", () => {
    expect(lots[0].spots.map((s) => s.spotNumber)).toEqual(["2", "10"]);
  });

  it("uses real spot coordinates for the lot position and distance", () => {
    expect(lots[0].lat).toBeCloseTo(49.0001, 4);
    expect(lots[0].distance).toBeLessThan(20);
    expect(lots[2].distance).toBeGreaterThan(200);
  });

  it("picks the nearest free spot, or null when full", () => {
    expect(lots[2].nearestFree.spotNumber).toBe("1");
    expect(lots[1].nearestFree).toBeNull();
  });

  it("works without an origin", () => {
    const noOrigin = groupByLot(SPOTS, null);
    expect(noOrigin[0].distance).toBeNull();
    expect(noOrigin[0].nearestFree.spotNumber).toBe("10");
  });
});

describe("filterLots and sortLots", () => {
  const lots = groupByLot(SPOTS, ORIGIN);

  it("hides full lots when only available is on", () => {
    expect(filterLots(lots, { onlyAvailable: true }).map((l) => l.lotNumber)).toEqual(["A", "C"]);
  });

  it("limits by distance", () => {
    expect(filterLots(lots, { maxDistance: 500 }).map((l) => l.lotNumber)).toEqual(["A", "C"]);
  });

  it("sorts by distance or by free spots", () => {
    expect(sortLots(lots, "nearest").map((l) => l.lotNumber)).toEqual(["A", "C", "B"]);
    expect(sortLots(lots, "free").map((l) => l.lotNumber)).toEqual(["C", "A", "B"]);
  });

  it("falls back to lot order when distances are unknown", () => {
    const noOrigin = groupByLot(SPOTS, null);
    expect(sortLots(noOrigin, "nearest").map((l) => l.lotNumber)).toEqual(["A", "B", "C"]);
  });
});
