import { describe, it, expect } from "vitest";
import { clusterLots } from "./cluster";

const lot = (id, lat, lng) => ({ id, lat, lng });

describe("clusterLots", () => {
  const near = [lot("A", 49.0, -122.0), lot("B", 49.0002, -122.0002)];
  const far = lot("C", 49.1, -122.1);

  it("merges lots that would overlap on screen", () => {
    const out = clusterLots([...near, far], 13);
    expect(out).toHaveLength(2);
    expect(out.find((c) => c.items.length === 2).items.map((l) => l.id)).toEqual(["A", "B"]);
  });

  it("separates the same lots once zoomed in", () => {
    const out = clusterLots([...near, far], 19);
    expect(out).toHaveLength(3);
    expect(out.every((c) => c.items.length === 1)).toBe(true);
  });

  it("keeps the lot id for singletons and returns everything unclustered without a zoom", () => {
    expect(clusterLots([far], 15)[0].id).toBe("C");
    expect(clusterLots(near, null)).toHaveLength(2);
  });
});
