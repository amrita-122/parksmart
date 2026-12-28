import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from "recharts";
import { CalendarCheck, CircleParking, DollarSign, Plus, Trash2, TrendingUp } from "lucide-react";

import { API_URL } from "../config";
import { STATE_LABEL, isFree, spotState } from "../lib/lots";
import { CHART_COLORS, COLORS } from "../theme";
import { Page, PageHeader, SectionTitle } from "../components/ui/Page";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { Badge } from "../components/ui/Badge";
import { statusTone } from "../components/ui/statusTone";
import { StatCard } from "../components/ui/StatCard";
import { DataTable } from "../components/ui/DataTable";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { useToast } from "../components/ui/toastContext";

const fmt = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

const TICK = { fontSize: 11, fill: COLORS.muted };
const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: `1px solid ${COLORS.line}`,
  boxShadow: "0 12px 40px rgba(31, 36, 48, 0.16)",
  fontSize: 12,
};

export default function AdminDashboard() {
  const [spots, setSpots] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [lotNumber, setLotNumber] = useState("");
  const [spotNumber, setSpotNumber] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [adding, setAdding] = useState(false);
  const [spotToDelete, setSpotToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const token = localStorage.getItem("token");
  const headers = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => { fetchAll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- load once on mount

  const fetchAll = async () => {
    try {
      const [spotsRes, reservationsRes, paymentsRes] = await Promise.all([
        axios.get(`${API_URL}/api/parking/all`, headers),
        axios.get(`${API_URL}/api/admin/reservations`, headers),
        axios.get(`${API_URL}/api/admin/payments`, headers),
      ]);
      setSpots(spotsRes.data);
      setReservations(reservationsRes.data);
      setPayments(paymentsRes.data);
    } catch (err) {
      console.error("Admin Dashboard Load Error:", err);
      toast.error("Couldn't load dashboard data.");
    }
  };

  const handleAddSpot = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await axios.post(
        `${API_URL}/api/parking/add`,
        { lotNumber, spotNumber, lat: parseFloat(lat), lng: parseFloat(lng) },
        headers
      );
      toast.success("New spot added.");
      setLotNumber(""); setSpotNumber(""); setLat(""); setLng("");
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't add the spot.");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteSpot = async () => {
    if (!spotToDelete) return;
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/api/parking/delete/${spotToDelete._id}`, headers);
      toast.success("Spot deleted.");
      fetchAll();
    } catch (err) {
      console.error("Delete spot failed:", err);
      toast.error("Failed to delete spot.");
    } finally {
      setDeleting(false);
      setSpotToDelete(null);
    }
  };

  // --- Analytics computations ---

  const availableCount = useMemo(() => spots.filter(isFree).length, [spots]);

  // Occupancy: available vs occupied
  const occupancyData = useMemo(() => [
    { name: "Available", value: availableCount },
    { name: "Occupied", value: spots.length - availableCount },
  ], [spots, availableCount]);

  // Revenue by day (last 7 days)
  const revenueByDay = useMemo(() => {
    const days = {};
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      days[key] = 0;
    }
    payments.forEach((p) => {
      if (p.status !== "completed") return;
      const key = new Date(p.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (key in days) days[key] += p.amount;
    });
    return Object.entries(days).map(([date, revenue]) => ({ date, revenue }));
  }, [payments]);

  // Reservations by status
  const reservationsByStatus = useMemo(() => {
    const counts = {};
    reservations.forEach((r) => {
      counts[r.status] = (counts[r.status] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [reservations]);

  // Summary stats
  const totalRevenue = useMemo(
    () => payments.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const spotColumns = [
    { key: "lotNumber", header: "Lot" },
    { key: "spotNumber", header: "Spot" },
    {
      key: "status",
      header: "Status",
      render: (s) => <Badge tone={isFree(s) ? "success" : "neutral"}>{STATE_LABEL[spotState(s)]}</Badge>,
    },
    { key: "reservedBy", header: "Reserved by", render: (s) => s.reservedBy ?? "–" },
    { key: "lat", header: "Lat", className: "tabular", render: (s) => s.lat.toFixed(5) },
    { key: "lng", header: "Lng", className: "tabular", render: (s) => s.lng.toFixed(5) },
    {
      key: "action",
      header: "",
      render: (s) => (
        <Button variant="ghost" size="sm" icon aria-label={`Delete spot ${s.spotNumber}`} onClick={() => setSpotToDelete(s)}>
          <Trash2 className="h-4 w-4 text-danger" strokeWidth={1.75} aria-hidden="true" />
        </Button>
      ),
    },
  ];

  const reservationColumns = [
    { key: "user", header: "User", render: (r) => r.userId?.email },
    { key: "spot", header: "Spot", render: (r) => r.spotId?.spotNumber },
    { key: "status", header: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
    { key: "start", header: "Start", className: "whitespace-nowrap", render: (r) => fmt(r.startTime) },
    { key: "end", header: "End", className: "whitespace-nowrap", render: (r) => fmt(r.endTime) },
  ];

  const paymentColumns = [
    { key: "user", header: "User", render: (p) => p.userId?.email },
    { key: "amount", header: "Amount", className: "tabular font-semibold", render: (p) => `$${p.amount}` },
    { key: "method", header: "Method", className: "capitalize", render: (p) => p.paymentMethod },
    { key: "status", header: "Status", render: (p) => <Badge tone={statusTone(p.status)}>{p.status}</Badge> },
    { key: "time", header: "Time", className: "whitespace-nowrap", render: (p) => fmt(p.timestamp) },
  ];

  return (
    <Page>
      <PageHeader title="Admin dashboard" description="Spots, reservations and revenue at a glance." />

      {/* Summary cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatCard icon={CircleParking} label="Total spots" value={spots.length} />
        <StatCard icon={CalendarCheck} label="Available" value={availableCount} hint={`${spots.length - availableCount} occupied`} />
        <StatCard icon={TrendingUp} label="Reservations" value={reservations.length} />
        <StatCard icon={DollarSign} label="Revenue" value={`$${totalRevenue.toFixed(2)}`} />
      </div>

      {/* Charts */}
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <SectionTitle>Revenue, last 7 days</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueByDay} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={COLORS.line} vertical={false} />
              <XAxis dataKey="date" tick={TICK} axisLine={false} tickLine={false} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`$${v.toFixed(2)}`, "Revenue"]} />
              <Line type="monotone" dataKey="revenue" stroke={COLORS.brand} strokeWidth={2.5} dot={{ r: 3, fill: COLORS.brand, strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionTitle>Spot occupancy</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={occupancyData} cx="50%" cy="46%" innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value" stroke="none">
                <Cell fill={COLORS.available} />
                <Cell fill={COLORS.occupied} />
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend iconType="circle" iconSize={8} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="md:col-span-3">
          <SectionTitle>Reservations by status</SectionTitle>
          <ResponsiveContainer width="100%" height={Math.max(120, reservationsByStatus.length * 44 + 20)}>
            <BarChart data={reservationsByStatus} layout="vertical" margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
              <XAxis type="number" tick={TICK} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="status" tick={TICK} axisLine={false} tickLine={false} width={84} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: COLORS.line, opacity: 0.5 }} />
              <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={18}>
                {reservationsByStatus.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Add New Spot */}
      <SectionTitle>Add a parking spot</SectionTitle>
      <Card className="mb-8">
        <form onSubmit={handleAddSpot} className="grid grid-cols-2 gap-3 lg:grid-cols-5 lg:items-end">
          <Field label="Lot number" value={lotNumber} onChange={(e) => setLotNumber(e.target.value)} placeholder="A" required />
          <Field label="Spot number" value={spotNumber} onChange={(e) => setSpotNumber(e.target.value)} placeholder="12" required />
          <Field label="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="49.0239" inputMode="decimal" required />
          <Field label="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="-122.2847" inputMode="decimal" required />
          <Button type="submit" loading={adding} className="col-span-2 lg:col-span-1">
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            Add spot
          </Button>
        </form>
      </Card>

      <SectionTitle>All parking spots</SectionTitle>
      <div className="mb-8">
        <DataTable columns={spotColumns} rows={spots} empty="No parking spots yet." />
      </div>

      <SectionTitle>Reservations</SectionTitle>
      <div className="mb-8">
        <DataTable columns={reservationColumns} rows={reservations} empty="No reservations yet." />
      </div>

      <SectionTitle>Payments</SectionTitle>
      <DataTable columns={paymentColumns} rows={payments} empty="No payments yet." />

      <ConfirmDialog
        open={!!spotToDelete}
        title="Delete this spot?"
        message={spotToDelete ? `Lot ${spotToDelete.lotNumber}, spot ${spotToDelete.spotNumber} will be removed from the map.` : ""}
        confirmLabel="Delete"
        tone="danger"
        loading={deleting}
        onConfirm={handleDeleteSpot}
        onCancel={() => setSpotToDelete(null)}
      />
    </Page>
  );
}
