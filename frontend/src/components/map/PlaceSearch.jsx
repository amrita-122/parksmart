import { useEffect, useRef } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { Search, X } from "lucide-react";

// Place search (Google Places Autocomplete). Reports the chosen place as plain data.
// Must be rendered inside <APIProvider>.
export function PlaceSearch({ onPlaceSelect, onClear, hasPlace, onFocus }) {
  const inputRef = useRef(null);
  const places = useMapsLibrary("places");

  useEffect(() => {
    if (!places || !inputRef.current) return undefined;
    const ac = new places.Autocomplete(inputRef.current, {
      fields: ["geometry", "name", "formatted_address"],
    });
    ac.addListener("place_changed", () => {
      const place = ac.getPlace();
      const loc = place?.geometry?.location;
      if (!loc) return;
      onPlaceSelect({
        lat: loc.lat(),
        lng: loc.lng(),
        label: place.name || place.formatted_address || "searched place",
        viewport: place.geometry.viewport || null,
      });
    });
    return () => window.google?.maps?.event?.clearInstanceListeners(ac);
  }, [places, onPlaceSelect]);

  const clear = () => {
    if (inputRef.current) inputRef.current.value = "";
    onClear();
  };

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        onFocus={onFocus}
        aria-label="Search for parking near a place"
        placeholder="Search a place or address"
        className="h-11 w-full rounded-full border border-transparent bg-field pl-10 pr-10 text-sm text-ink placeholder:text-faint transition focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/15"
      />
      {hasPlace ? (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-faint hover:bg-white hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
