import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ParkingSquare, Receipt } from "lucide-react";
import { API_URL } from "../config";
import { Page, PageHeader, SectionTitle } from "../components/ui/Page";
import { Card, IconTile } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { statusTone } from "../components/ui/statusTone";
import { EmptyState } from "../components/ui/EmptyState";
import { EmptyListIllustration } from "../components/ui/illustrations";
import { useToast } from "../components/ui/toastContext";

const fmt = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function History() {
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const toast = useToast();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [res1, res2] = await Promise.all([
          axios.get(`${API_URL}/api/user/reservations`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_URL}/api/user/payments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setReservations(res1.data);
        setPayments(res2.data);
      } catch (err) {
        console.error("Failed to fetch history", err);
        toast.error("Couldn't load your history.");
      }
    };
    fetchHistory();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps -- toast is stable

  return (
    <Page narrow>
      <PageHeader title="History" description="Your reservations and payments." />

      <SectionTitle>Reservations</SectionTitle>
      {reservations.length === 0 ? (
        <Card padded={false} className="mb-8">
          <EmptyState
            illustration={EmptyListIllustration}
            title="No reservations found."
            message="Your bookings will show up here once you reserve a spot."
            action={
              <Button as={Link} to="/reserve" size="sm">
                Reserve a spot
              </Button>
            }
          />
        </Card>
      ) : (
        <Card padded={false} className="mb-8">
          <ul className="divide-y divide-line">
            {reservations.map((res) => (
              <li key={res._id} className="flex items-center gap-3 px-4 py-3.5">
                <IconTile icon={ParkingSquare} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">Spot {res.spotId?.spotNumber}</p>
                  <p className="truncate text-xs text-muted">
                    {fmt(res.startTime)} – {fmt(res.endTime)}
                  </p>
                </div>
                <Badge tone={statusTone(res.status)}>{res.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <SectionTitle>Payments</SectionTitle>
      {payments.length === 0 ? (
        <Card padded={false}>
          <EmptyState
            illustration={EmptyListIllustration}
            title="No payments found."
            message="Payments for your reservations will appear here."
          />
        </Card>
      ) : (
        <Card padded={false}>
          <ul className="divide-y divide-line">
            {payments.map((p) => (
              <li key={p._id} className="flex items-center gap-3 px-4 py-3.5">
                <IconTile icon={Receipt} tone="neutral" />
                <div className="min-w-0 flex-1">
                  <p className="tabular font-semibold text-ink">${p.amount}</p>
                  <p className="truncate text-xs text-muted">
                    <span className="capitalize">{p.paymentMethod}</span>
                    {" · "}
                    {fmt(p.timestamp)}
                  </p>
                </div>
                <Badge tone={statusTone(p.status)}>{p.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  );
}
