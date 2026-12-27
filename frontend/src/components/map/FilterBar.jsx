import { Chip } from "../ui/Chip";

const DISTANCES = [
  { label: "Any distance", value: null },
  { label: "< 500 m", value: 500 },
  { label: "< 1 km", value: 1000 },
];

// Availability toggle, distance limit and sort order for the lot list.
export function FilterBar({ filters, onChange, hasOrigin }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <div
      role="group"
      aria-label="Filter and sort parking lots"
      className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1"
    >
      <Chip active={filters.onlyAvailable} onClick={() => set({ onlyAvailable: !filters.onlyAvailable })}>
        Available now
      </Chip>

      <span className="mx-0.5 w-px shrink-0 self-stretch bg-line" aria-hidden="true" />

      {DISTANCES.map((d) => (
        <Chip
          key={d.label}
          active={filters.maxDistance === d.value}
          disabled={d.value != null && !hasOrigin}
          onClick={() => set({ maxDistance: d.value })}
        >
          {d.label}
        </Chip>
      ))}

      <span className="mx-0.5 w-px shrink-0 self-stretch bg-line" aria-hidden="true" />

      <Chip active={filters.sort === "nearest"} disabled={!hasOrigin} onClick={() => set({ sort: "nearest" })}>
        Nearest
      </Chip>
      <Chip active={filters.sort === "free"} onClick={() => set({ sort: "free" })}>
        Most free
      </Chip>
    </div>
  );
}
