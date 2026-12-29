import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { APIProvider, Map, ControlPosition } from "@vis.gl/react-google-maps";
import { useNavigate } from "react-router-dom";
import { LocateFixed, MapPinOff, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { Button } from "./ui/Button";
import { useToast } from "./ui/toastContext";
import { DiscoveryPanel } from "./map/DiscoveryPanel";
import { MapSheet } from "./map/MapSheet";
import { MapLayers } from "./map/MapLayers";
import { PlaceSearch } from "./map/PlaceSearch";
import { SelectedSpotCard } from "./map/SelectedSpotCard";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { useParkingSpots } from "../hooks/useParkingSpots";
import { googleMapsDirectionsUrl } from "../lib/externalMaps";
import { haversine } from "../lib/geo";
import { STATE_LABEL, distanceFrom, filterLots, groupByLot, isFree, sortLots, spotState } from "../lib/lots";

const API_KEY = import.meta.env.VITE_MAPS_API;
const DEFAULT_CENTER = { lat: 49.0239, lng: -122.2847 };
const SELECTION_KEY = "parksmart:selectedSpot";
const DEFAULT_FILTERS = { onlyAvailable: true, maxDistance: null, sort: "nearest" };

// The selected spot survives leaving for the Reserve page and coming back.
const readSelection = () => {
  try {
    return sessionStorage.getItem(SELECTION_KEY);
  } catch {
    return null;
  }
};
const writeSelection = (id) => {
  try {
    if (id) sessionStorage.setItem(SELECTION_KEY, id);
    else sessionStorage.removeItem(SELECTION_KEY);
  } catch {
    // storage unavailable: selection just won't persist
  }
};

// "Fit all parking" also includes the user's own position when they are within this distance of a spot.
const INCLUDE_USER_WITHIN_M = 5000;

/* ═══════════════════════════════════════════════════════════
   Parking discovery page body.
   Desktop: side panel | map. Mobile/tablet: map above a bottom sheet.
   Directions are a plain link out to Google Maps that the user taps; nothing opens on its own.
═══════════════════════════════════════════════════════════ */
export const Maps = ({ nearestSpot, userLocation, locationStatus, onRequestLocation }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const { spots, status, reload } = useParkingSpots();

  const [selectedSpotId, setSelectedSpotId] = useState(readSelection);
  const [focusedLotId, setFocusedLotId] = useState(null);
  const [expandedLotId, setExpandedLotId] = useState(null);
  const [place, setPlace] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [panelOpen, setPanelOpen] = useState(true);
  const [snap, setSnap] = useState("half");
  const [focus, setFocus] = useState(null);
  const [fit, setFit] = useState(null);
  const [takenSpotId, setTakenSpotId] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const [mapError, setMapError] = useState(!API_KEY);
  const pendingLocate = useRef(false);

  // Google reports a bad or restricted API key through this global rather than a load error.
  useEffect(() => {
    window.gm_authFailure = () => setMapError(true);
    return () => {
      delete window.gm_authFailure;
    };
  }, []);

  /* ── Derived data. Everything comes from the live `spots`, so socket updates flow straight through. ── */
  const origin = useMemo(() => (place ? { lat: place.lat, lng: place.lng } : userLocation), [place, userLocation]);
  const hasOrigin = !!origin;
  const sort = !hasOrigin && filters.sort === "nearest" ? "free" : filters.sort;

  const allLots = useMemo(() => groupByLot(spots, origin), [spots, origin]);
  const lots = useMemo(
    () => sortLots(filterLots(allLots, { onlyAvailable: filters.onlyAvailable, maxDistance: filters.maxDistance }), sort),
    [allLots, filters.onlyAvailable, filters.maxDistance, sort]
  );
  const totalFree = useMemo(() => lots.reduce((n, l) => n + l.free, 0), [lots]);

  const selectedSpot = useMemo(() => spots.find((s) => s._id === selectedSpotId) || null, [spots, selectedSpotId]);
  const focusedLot = useMemo(() => allLots.find((l) => l.id === focusedLotId) || null, [allLots, focusedLotId]);
  // Markers follow the filters, but the lot you are looking at never disappears from the map.
  const mapLots = useMemo(
    () => (focusedLot && !lots.includes(focusedLot) ? [...lots, focusedLot] : lots),
    [lots, focusedLot]
  );

  const nearestLive = useMemo(
    () => (nearestSpot ? spots.find((s) => s._id === nearestSpot._id) || null : null),
    [spots, nearestSpot]
  );
  const closestLotId = nearestLive && isFree(nearestLive) ? nearestLive.lotNumber : null;

  const destination = useMemo(
    () => (selectedSpot ? { lat: selectedSpot.lat, lng: selectedSpot.lng } : null),
    [selectedSpot]
  );
  const mapsUrl = destination ? googleMapsDirectionsUrl(destination) : "";

  const alternatives = useMemo(() => {
    if (!selectedSpot) return [];
    return (focusedLot?.spots || allLots.find((l) => l.id === selectedSpot.lotNumber)?.spots || []).filter(
      (s) => isFree(s) && s._id !== selectedSpot._id
    );
  }, [selectedSpot, focusedLot, allLots]);

  /* ── Selection bookkeeping ── */
  useEffect(() => writeSelection(selectedSpotId), [selectedSpotId]);

  // Opening view, decided once the spots are in and the location attempt has settled: bring back a
  // remembered selection, otherwise fit the map to the parking (plus the user, if they are close).
  // After this the camera only moves when the user asks it to.
  const restored = useRef(false);
  useEffect(() => {
    if (status !== "ready" || restored.current || locationStatus === "loading") return;
    restored.current = true;

    const spot = selectedSpotId ? spots.find((s) => s._id === selectedSpotId) : null;
    if (selectedSpotId && !spot) setSelectedSpotId(null);
    if (spot) {
      setFocusedLotId(spot.lotNumber);
      setExpandedLotId(spot.lotNumber);
      setFocus({ lat: spot.lat, lng: spot.lng, id: Date.now() });
      return;
    }

    const open = spots.filter(isFree);
    const points = (open.length ? open : spots).map((s) => ({ lat: s.lat, lng: s.lng }));
    if (userLocation && points.some((p) => haversine(userLocation, p) <= INCLUDE_USER_WITHIN_M)) points.push(userLocation);
    if (points.length) setFit({ points, id: Date.now() });
  }, [status, spots, selectedSpotId, locationStatus, userLocation]);

  // A spot deleted by an admin while selected.
  useEffect(() => {
    if (status === "ready" && restored.current && selectedSpotId && !selectedSpot) {
      setSelectedSpotId(null);
      setAnnouncement("The selected spot is no longer listed.");
    }
  }, [status, selectedSpotId, selectedSpot]);

  // Notice when the selected spot flips from free to taken while the user is looking at it.
  const lastSeen = useRef({ id: null, available: null, silent: null });
  useEffect(() => {
    if (!selectedSpot) {
      lastSeen.current = { id: null, available: null, silent: null };
      return;
    }
    const prev = lastSeen.current;
    if (prev.id === selectedSpot._id && prev.available && !selectedSpot.isAvailable) {
      setTakenSpotId(selectedSpot._id);
      setAnnouncement(`Spot ${selectedSpot.spotNumber} in lot ${selectedSpot.lotNumber} was just taken.`);
    }
    const silent = !!selectedSpot.sensorSilent;
    if (prev.id === selectedSpot._id && prev.silent !== silent) {
      setAnnouncement(
        silent
          ? `No signal from the sensor on spot ${selectedSpot.spotNumber} in lot ${selectedSpot.lotNumber}.`
          : `The sensor on spot ${selectedSpot.spotNumber} is back. ${STATE_LABEL[spotState(selectedSpot)]}.`
      );
    }
    lastSeen.current = { id: selectedSpot._id, available: selectedSpot.isAvailable, silent };
  }, [selectedSpot]);

  const focusOn = useCallback((point, zoom) => setFocus({ lat: point.lat, lng: point.lng, zoom, id: Date.now() }), []);

  // `move: false` selects without touching the camera (used for the automatic first pick).
  const applySelection = useCallback(
    (spot, { move = true } = {}) => {
      setSelectedSpotId(spot._id);
      setFocusedLotId(spot.lotNumber);
      setExpandedLotId(spot.lotNumber);
      setTakenSpotId(null);
      setPanelOpen(true);
      setSnap("peek");
      setAnnouncement(
        `Selected lot ${spot.lotNumber}, spot ${spot.spotNumber}. ${STATE_LABEL[spotState(spot)]}.`
      );
      if (move) focusOn(spot);
    },
    [focusOn]
  );

  const selectSpot = useCallback((spot) => applySelection(spot), [applySelection]);

  const clearSelection = useCallback(() => {
    setSelectedSpotId(null);
    setFocusedLotId(null);
    setTakenSpotId(null);
    setAnnouncement("Selection cleared.");
  }, []);

  const selectLot = useCallback(
    (lot) => {
      if (lot.nearestFree) {
        applySelection(lot.nearestFree);
        return;
      }
      // Full lot: show it and its spots, but there is nothing to select.
      setSelectedSpotId(null);
      setFocusedLotId(lot.id);
      setExpandedLotId(lot.id);
      setAnnouncement(lot.silent ? `Lot ${lot.lotNumber} has no spots known to be free.` : `Lot ${lot.lotNumber} is full.`);
      focusOn(lot);
    },
    [applySelection, focusOn]
  );

  const toggleLot = useCallback((lot) => setExpandedLotId((cur) => (cur === lot.id ? null : lot.id)), []);

  // Pre-select the closest free spot once, so the page opens with something useful.
  const autoSelected = useRef(false);
  useEffect(() => {
    if (!nearestLive || autoSelected.current || status !== "ready") return;
    autoSelected.current = true;
    if (!selectedSpotId && isFree(nearestLive)) applySelection(nearestLive, { move: false });
  }, [nearestLive, status, selectedSpotId, applySelection]);

  const handlePlaceSelect = useCallback((p) => setPlace(p), []);
  const handleClearPlace = useCallback(() => setPlace(null), []);

  // Locate Me: centre on the user, asking for location first if we don't have it yet.
  const handleLocate = () => {
    if (userLocation) {
      focusOn(userLocation, 16);
      return;
    }
    if (locationStatus === "denied") {
      toast.error("Location is blocked. Allow it in your browser settings, then try again.");
    }
    pendingLocate.current = true;
    onRequestLocation?.();
  };
  useEffect(() => {
    if (userLocation && pendingLocate.current) {
      pendingLocate.current = false;
      focusOn(userLocation, 16);
    }
  }, [userLocation, focusOn]);
  useEffect(() => {
    if (locationStatus === "denied" || locationStatus === "unavailable") pendingLocate.current = false;
  }, [locationStatus]);

  /* ── Reserve ── */
  const handleReserveSpot = (spot) => {
    if (!spot || !isFree(spot)) {
      toast.error("That spot is no longer available.");
      return;
    }
    navigate(`/reserve?spotId=${spot._id}`);
  };
  const handleReserve = () => handleReserveSpot(selectedSpot);

  const handlePickAnother = () => {
    if (!alternatives.length) {
      toast.info("No other free spots in this lot.");
      return;
    }
    const best = origin
      ? alternatives.reduce((a, b) => (haversine(origin, b) < haversine(origin, a) ? b : a))
      : alternatives[0];
    applySelection(best);
  };

  /* ── Panels ── */
  const spotCard = selectedSpot ? (
    <SelectedSpotCard
      spot={selectedSpot}
      distance={distanceFrom(origin, selectedSpot)}
      mapsUrl={mapsUrl}
      hasAlternative={alternatives.length > 0}
      justTaken={takenSpotId === selectedSpot._id}
      onReserve={handleReserve}
      onPickAnother={handlePickAnother}
      onClose={clearSelection}
    />
  ) : null;

  const search = (
    <PlaceSearch
      onPlaceSelect={handlePlaceSelect}
      onClear={handleClearPlace}
      hasPlace={!!place}
      onFocus={() => setSnap((s) => (s === "peek" ? "half" : s))}
    />
  );

  const discovery = (compact) => (
    <DiscoveryPanel
      searchSlot={isDesktop ? search : null}
      lots={lots}
      totalLots={allLots.length}
      totalFree={totalFree}
      status={status}
      onRetry={reload}
      filters={{ ...filters, sort }}
      onFiltersChange={setFilters}
      hasOrigin={hasOrigin}
      place={place}
      onClearPlace={handleClearPlace}
      locationStatus={locationStatus}
      onRequestLocation={onRequestLocation}
      focusedLotId={focusedLotId}
      expandedLotId={expandedLotId}
      selectedSpotId={selectedSpotId}
      closestLotId={closestLotId}
      onSelectLot={selectLot}
      onToggleLot={toggleLot}
      onSelectSpot={selectSpot}
      onReserveSpot={handleReserveSpot}
      card={spotCard}
      cardOnTop={!isDesktop}
      compact={compact}
    />
  );

  return (
    <APIProvider apiKey={API_KEY} onError={() => setMapError(true)}>
      <div className="flex h-full min-h-0 flex-col lg:flex-row">
        {isDesktop ? (
          <aside
            aria-label="Parking discovery"
            inert={!panelOpen}
            className={`shrink-0 overflow-hidden border-line bg-white transition-[width] duration-200 ${
              panelOpen ? "w-[26rem] border-r" : "w-0"
            }`}
          >
            <div className="h-full w-[26rem]">{discovery(false)}</div>
          </aside>
        ) : null}

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="relative min-h-0 flex-1">
            {mapError ? (
              <div role="alert" className="flex h-full w-full flex-col items-center justify-center gap-2 bg-field p-6 text-center">
                <MapPinOff className="h-8 w-8 text-faint" strokeWidth={1.5} aria-hidden="true" />
                <p className="font-semibold text-ink">The map couldn't load</p>
                <p className="max-w-xs text-sm text-muted">
                  You can still browse, reserve and get directions from the parking list.
                </p>
              </div>
            ) : (
              <Map
                mapId="bf51a910020fa25a"
                defaultZoom={15}
                defaultCenter={userLocation || DEFAULT_CENTER}
                gestureHandling="greedy"
                mapTypeId="roadmap"
                clickableIcons={false}
                streetViewControl={false}
                mapTypeControl={false}
                fullscreenControl={false}
                zoomControl={isDesktop}
                zoomControlOptions={{ position: ControlPosition.RIGHT_CENTER }}
                className="h-full w-full"
              >
                <MapLayers
                  lots={mapLots}
                  focusedLotId={focusedLotId}
                  focusedLotSpots={focusedLot ? focusedLot.spots : []}
                  selectedSpot={selectedSpot}
                  userLocation={userLocation}
                  place={place}
                  focus={focus}
                  fit={fit}
                  onSelectLot={selectLot}
                  onSelectSpot={selectSpot}
                />
              </Map>
            )}

            {!isDesktop ? (
              <div className="absolute inset-x-3 top-3 z-10 rounded-full bg-white shadow-float">{search}</div>
            ) : null}

            {isDesktop ? (
              <Button
                variant="outline"
                size="md"
                icon
                className="absolute left-3 top-3 z-10 shadow-soft"
                aria-label={panelOpen ? "Hide parking list" : "Show parking list"}
                aria-expanded={panelOpen}
                onClick={() => setPanelOpen((o) => !o)}
              >
                {panelOpen ? (
                  <PanelLeftClose className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <PanelLeftOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                )}
              </Button>
            ) : null}

            {!mapError ? (
              <Button
                variant="outline"
                size="md"
                icon
                className="absolute bottom-6 right-3 z-10 !h-11 !w-11 shadow-float"
                aria-label="Show my location"
                onClick={handleLocate}
              >
                <LocateFixed className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>

        {!isDesktop ? (
          <MapSheet
            snap={snap}
            onSnapChange={setSnap}
            peekHeight={selectedSpot ? "16rem" : "9rem"}
            label="Parking discovery"
          >
            {discovery(snap === "peek")}
          </MapSheet>
        ) : null}

        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </APIProvider>
  );
};

export default Maps;
