import Maps from "../components/Maps";
import { useEffect, useState } from "react";
import axios from "axios";

import { API_URL } from "../config";
import { useUserLocation } from "../hooks/useUserLocation";

export const Home = () => {
  const [nearestSpot, setNearestSpot] = useState(null);
  const token = localStorage.getItem("token");
  const { location, status, request } = useUserLocation();
  const lat = location?.lat;
  const lng = location?.lng;

  useEffect(() => {
    if (lat == null || lng == null) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const res = await axios.get(`${API_URL}/api/parking/nearest?lat=${lat}&lng=${lng}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) setNearestSpot(res.data);
      } catch (err) {
        // 404 = no available spots, which is not a crash, just nothing to highlight
        if (err.response?.status !== 404) console.error("Failed to fetch nearest spot:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, lat, lng]);

  return (
    // Fill the viewport minus the top bar (3.5rem) and, on phones, the bottom tab bar (3.5rem)
    <div className="h-[calc(100dvh-7rem)] md:h-[calc(100dvh-3.5rem)]">
      <Maps
        nearestSpot={nearestSpot}
        userLocation={location}
        locationStatus={status}
        onRequestLocation={request}
      />
    </div>
  );
};
