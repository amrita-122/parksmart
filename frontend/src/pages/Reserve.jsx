import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_URL } from "../config";
import { isFree } from "../lib/lots";
import { PRICE_PER_HOUR } from "../constants";
import { Page, PageHeader } from "../components/ui/Page";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Field, SelectField } from "../components/ui/Field";
import { useToast } from "../components/ui/toastContext";

export default function Reserve() {
  const [spots, setSpots] = useState([]);
  const [searchParams] = useSearchParams();
  const [selectedSpot, setSelectedSpot] = useState(searchParams.get("spotId") || "");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const toast = useToast();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchSpots = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/parking/all`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const free = res.data.filter(isFree);
        setSpots(free);
        // A spot picked on the map may have been taken since: don't leave it selected.
        const wanted = searchParams.get("spotId");
        if (wanted && !free.some((s) => s._id === wanted)) {
          toast.error("That spot is no longer available. Please choose another.");
          setSelectedSpot((cur) => (cur === wanted ? "" : cur));
        }
      } catch {
        toast.error("Couldn't load parking spots. Please try again.");
      }
    };
    fetchSpots();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps -- toast and searchParams are read once on load

  const durationInHours =
    startTime && endTime && new Date(endTime) > new Date(startTime)
      ? Math.ceil((new Date(endTime) - new Date(startTime)) / (60 * 60 * 1000))
      : 0;
  const amount = durationInHours * PRICE_PER_HOUR;

  const handleContinueToPayment = (e) => {
    e.preventDefault();
    const next = {};
    if (!selectedSpot) next.spot = "Choose a spot.";
    if (!startTime) next.start = "Choose a start time.";
    if (!endTime) next.end = "Choose an end time.";

    if (startTime) {
      const start = new Date(startTime);
      const max = new Date(Date.now() + 20 * 60 * 1000);
      if (start > max) next.start = "Reservation must start within 20 minutes from now.";
      else if (endTime && new Date(endTime) <= start) next.end = "End time must be after the start time.";
    }

    setErrors(next);
    if (Object.keys(next).length) return;

    navigate("/payment", {
      state: {
        spotId: selectedSpot,
        startTime,
        endTime,
        amount,
      },
    });
  };

  return (
    <Page narrow>
      <PageHeader title="Reserve a spot" description="Pick a free spot and the time you need it." />

      <Card>
        <form onSubmit={handleContinueToPayment} noValidate className="space-y-4">
          <SelectField
            label="Available spots"
            value={selectedSpot}
            error={errors.spot}
            onChange={(e) => setSelectedSpot(e.target.value)}
          >
            <option value="">Select a spot</option>
            {spots.map((spot) => (
              <option key={spot._id} value={spot._id}>
                Lot {spot.lotNumber} · Spot {spot.spotNumber}
              </option>
            ))}
          </SelectField>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Start time"
              type="datetime-local"
              value={startTime}
              error={errors.start}
              hint="Must start within 20 minutes."
              onChange={(e) => setStartTime(e.target.value)}
            />
            <Field
              label="End time"
              type="datetime-local"
              value={endTime}
              error={errors.end}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-field px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink">Estimated total</p>
              <p className="text-xs text-muted">
                ${PRICE_PER_HOUR}/hour{durationInHours ? ` · ${durationInHours} hour${durationInHours > 1 ? "s" : ""}` : ""}
              </p>
            </div>
            <p className="tabular text-2xl font-bold text-ink">${amount}</p>
          </div>

          <Button type="submit" size="lg" fullWidth>
            Continue to payment
          </Button>
        </form>
      </Card>
    </Page>
  );
}
