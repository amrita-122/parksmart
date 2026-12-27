import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { API_URL } from "../config";

// Loads every parking spot and keeps availability live through the backend's `spot:updated`
// socket event. status: "loading" | "ready" | "error".
export function useParkingSpots() {
  const [spots, setSpots] = useState([]);
  const [status, setStatus] = useState("loading");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/parking/all`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSpots(Array.isArray(data) ? data : []);
      setStatus("ready");
    } catch (err) {
      console.error("Failed to load parking spots:", err);
      // Keep showing what we have if a refresh fails.
      setStatus((s) => (s === "ready" ? "ready" : "error"));
    }
  }, []);

  useEffect(() => {
    load();

    const socket = io(API_URL, { transports: ["websocket"], reconnectionAttempts: 5 });
    socket.on("connect_error", () => {});
    socket.on("spot:updated", (updated) => {
      setSpots((prev) =>
        prev.some((s) => s._id === updated._id)
          ? prev.map((s) => (s._id === updated._id ? updated : s))
          : [...prev, updated]
      );
    });
    // Missed updates while disconnected: reload everything once we are back.
    socket.io.on("reconnect", load);

    return () => {
      socket.io.off("reconnect", load);
      socket.disconnect();
    };
  }, [load]);

  return { spots, status, reload: load };
}
