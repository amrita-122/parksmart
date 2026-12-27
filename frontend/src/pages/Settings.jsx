import { useEffect, useState } from "react";
import axios from "axios";
import { Mail, Phone, User, Wallet } from "lucide-react";

import { API_URL } from "../config";
import { Page, PageHeader } from "../components/ui/Page";
import { Card, IconTile } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useToast } from "../components/ui/toastContext";

export default function SettingsPage() {
  const [userData, setUserData] = useState({ name: "", email: "", phoneNumber: "" });
  const [walletBalance, setWalletBalance] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [profileRes, walletRes] = await Promise.all([
          axios.get(`${API_URL}/app/settings`, { headers }),
          axios.get(`${API_URL}/api/user/wallet`, { headers }),
        ]);
        setUserData({
          name: profileRes.data.name,
          email: profileRes.data.email,
          phoneNumber: profileRes.data.phoneNumber,
        });
        setWalletBalance(walletRes.data.walletBalance);
      } catch (err) {
        console.error("Failed to fetch user:", err);
        toast.error("Failed to load your account details.");
      }
    };
    fetchUserData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- load once on mount

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`${API_URL}/app/settings`, { ...userData }, { headers });
      toast.success("Your changes were saved.");
    } catch (err) {
      console.error("Update failed:", err);
      toast.error("Couldn't save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setUserData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Page narrow>
      <PageHeader title="Settings" description="Manage your account and wallet." />

      {walletBalance !== null && (
        <Card className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Wallet balance</p>
            <p className="tabular mt-1 text-3xl font-bold tracking-tight text-ink">${walletBalance.toFixed(2)}</p>
          </div>
          <IconTile icon={Wallet} />
        </Card>
      )}

      <Card>
        <h2 className="mb-4 text-base font-semibold text-ink">Profile</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <Field label="Name" name="name" icon={User} value={userData.name} onChange={handleChange} />
          <Field label="Email" name="email" type="email" icon={Mail} value={userData.email} onChange={handleChange} />
          <Field
            label="Phone number"
            name="phoneNumber"
            type="tel"
            icon={Phone}
            value={userData.phoneNumber}
            onChange={handleChange}
          />
          <Button type="submit" size="lg" fullWidth loading={saving}>
            Save changes
          </Button>
        </form>
      </Card>
    </Page>
  );
}
