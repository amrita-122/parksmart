import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { LogIn, LogOut, ParkingSquare } from "lucide-react";
import { API_URL } from "../config";
import { Page, PageHeader } from "../components/ui/Page";
import { Card, IconTile } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { statusTone } from "../components/ui/statusTone";
import { EmptyState } from "../components/ui/EmptyState";
import { PageLoader } from "../components/ui/Spinner";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { CalendarIllustration } from "../components/ui/illustrations";
import { useToast } from "../components/ui/toastContext";

const fmt = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function CheckInOut() {
  const [reservation, setReservation] = useState(null);
  const [status, setStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const toast = useToast();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchCurrentReservation = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/user/reservations`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const active = res.data.find(
          (r) => r.status === "reserved" || r.status === "checked-in"
        );

        if (active) {
          setReservation(active);
          setStatus(active.status);
        } else {
          setReservation(null);
        }
      } catch (err) {
        console.error("Failed to fetch reservation", err);
        toast.error("Couldn't load your reservation.");
      } finally {
        setLoaded(true);
      }
    };

    fetchCurrentReservation();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps -- toast is stable

  const handleCheckIn = async () => {
    setBusy(true);
    try {
      await axios.post(
        `${API_URL}/api/parking/checkin`,
        { reservationId: reservation._id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success("Checked in successfully.");
      setStatus("checked-in");
    } catch (err) {
      console.error("Check-in failed", err);
      toast.error("Check-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    setBusy(true);
    try {
      const { data } = await axios.post(
        `${API_URL}/api/user/checkout-credit`,
        { reservationId: reservation._id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success(
        data.walletCredit > 0
          ? `Checked out. $${data.walletCredit.toFixed(2)} of unused time was added to your wallet.`
          : "Checked out successfully."
      );
      setReservation(null);
    } catch (err) {
      console.error("Check-out failed", err);
      toast.error("Check-out failed. Please try again.");
    } finally {
      setBusy(false);
      setConfirmOut(false);
    }
  };

  if (!loaded) {
    return (
      <Page narrow>
        <PageLoader />
      </Page>
    );
  }

  if (!reservation) {
    return (
      <Page narrow>
        <PageHeader title="Check in / out" />
        <Card>
          <EmptyState
            illustration={CalendarIllustration}
            title="No active reservation"
            message="Reserve a spot and it will show up here when it's time to check in."
            action={
              <Button as={Link} to="/reserve">
                Reserve a spot
              </Button>
            }
          />
        </Card>
      </Page>
    );
  }

  return (
    <Page narrow>
      <PageHeader title="Check in / out" description="Your current reservation." />

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <IconTile icon={ParkingSquare} />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Lot {reservation.spotId?.lotNumber}
              </p>
              <p className="text-xl font-bold text-ink">Spot {reservation.spotId?.spotNumber}</p>
            </div>
          </div>
          <Badge tone={statusTone(status)}>{status}</Badge>
        </div>

        {reservation.startTime && reservation.endTime ? (
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
            <div>
              <dt className="text-muted">From</dt>
              <dd className="mt-0.5 font-medium text-ink">{fmt(reservation.startTime)}</dd>
            </div>
            <div>
              <dt className="text-muted">To</dt>
              <dd className="mt-0.5 font-medium text-ink">{fmt(reservation.endTime)}</dd>
            </div>
          </dl>
        ) : null}

        {status === "reserved" && (
          <Button size="lg" fullWidth className="mt-5" onClick={handleCheckIn} loading={busy}>
            <LogIn className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Check in
          </Button>
        )}

        {status === "checked-in" && (
          <Button variant="secondary" size="lg" fullWidth className="mt-5" onClick={() => setConfirmOut(true)}>
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Check out
          </Button>
        )}
      </Card>

      <ConfirmDialog
        open={confirmOut}
        title="Check out now?"
        message="Any unused time is credited to your wallet."
        confirmLabel="Check out"
        loading={busy}
        onConfirm={handleCheckOut}
        onCancel={() => setConfirmOut(false)}
      />
    </Page>
  );
}
