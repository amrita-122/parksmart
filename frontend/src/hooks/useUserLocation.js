import { useCallback, useEffect, useState } from "react";

// One-shot browser location. status: "loading" | "ok" | "denied" | "unavailable".
// Live tracking during navigation is handled separately by useNavigation.
export function useUserLocation() {
  const [state, setState] = useState({ location: null, status: "loading" });

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ location: null, status: "unavailable" });
      return;
    }
    setState((s) => ({ ...s, status: "loading" }));
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({ location: { lat: pos.coords.latitude, lng: pos.coords.longitude }, status: "ok" }),
      (err) =>
        setState((s) => ({ ...s, status: err.code === 1 ? "denied" : "unavailable" })),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    request();
  }, [request]);

  return { ...state, request };
}
