import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";
import { CreditCard, Wallet } from "lucide-react";
import { API_URL } from "../config";
import { COLORS } from "../theme";
import { Page, PageHeader } from "../components/ui/Page";
import { Card, IconTile } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { CalendarIllustration } from "../components/ui/illustrations";
import { useToast } from "../components/ui/toastContext";

const CARD_OPTIONS = {
  hidePostalCode: true,
  style: {
    base: {
      fontFamily: '"DM Sans", system-ui, sans-serif',
      fontSize: "15px",
      color: COLORS.ink,
      "::placeholder": { color: "#9CA3AF" },
    },
    invalid: { color: "#B91C1C" },
  },
};

const fmt = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function Payment() {
  const { state } = useLocation();
  const { spotId, startTime, endTime, amount } = state || {};
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const toast = useToast();
  const token = localStorage.getItem("token");
  const [walletBalance, setWalletBalance] = useState(0);
  const [paying, setPaying] = useState(null); // "card" | "wallet" | null

  useEffect(() => {
    axios
      .get(`${API_URL}/api/user/wallet`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setWalletBalance(res.data.walletBalance))
      .catch(() => setWalletBalance(0));
  }, [token]);

  if (!state) {
    return (
      <Page narrow>
        <Card>
          <EmptyState
            illustration={CalendarIllustration}
            title="Nothing to pay for yet"
            message="Choose a spot and a time first, then come back to pay."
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

  const handleWalletPayment = async () => {
    setPaying("wallet");
    try {
      await axios.post(
        `${API_URL}/api/parking/reserve`,
        { spotId, startTime, endTime, useWallet: true },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate("/payment/success");
    } catch (err) {
      console.error("Wallet payment failed", err);
      toast.error(err?.response?.data?.message || "Wallet payment failed.");
      setPaying(null);
    }
  };

  const handleStripePayment = async () => {
    setPaying("card");
    try {
      // 1. Create payment intent (the server prices it from the booked times)
      const { data: clientSecret } = await axios.post(
        `${API_URL}/api/payment/create-intent`,
        { startTime, endTime },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 2. Confirm Stripe payment
      const cardElement = elements.getElement(CardElement);
      const { paymentIntent, error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: cardElement },
      });

      if (error) {
        toast.error("Payment failed: " + error.message);
        setPaying(null);
        return;
      }

      // 3. Save the payment to the DB first
      await axios.post(
        `${API_URL}/api/payment/checkout`,
        {
          reservationId: null,
          transactionId: paymentIntent.id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 4. Now reserve the spot — payment will be found in Mongo
      await axios.post(
        `${API_URL}/api/parking/reserve`,
        { spotId, startTime, endTime },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate("/payment/success");
    } catch (err) {
      console.error("Unhandled error", err);
      toast.error(err?.response?.data?.message || "Payment or reservation failed.");
      setPaying(null);
    }
  };

  const walletShort = walletBalance < amount;

  return (
    <Page narrow>
      <PageHeader title="Payment" description="Review your reservation and choose how to pay." />

      <Card className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Amount due</p>
        <p className="tabular mt-1 text-4xl font-bold tracking-tight text-ink">${amount}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
          <div>
            <dt className="text-muted">From</dt>
            <dd className="mt-0.5 font-medium text-ink">{fmt(startTime)}</dd>
          </div>
          <div>
            <dt className="text-muted">To</dt>
            <dd className="mt-0.5 font-medium text-ink">{fmt(endTime)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="mb-4">
        <div className="mb-4 flex items-center gap-3">
          <IconTile icon={CreditCard} />
          <h2 className="text-base font-semibold text-ink">Pay by card</h2>
        </div>
        <div className="rounded-xl border border-transparent bg-field px-3.5 py-3.5 focus-within:border-brand focus-within:bg-white focus-within:ring-4 focus-within:ring-brand/15">
          <CardElement options={CARD_OPTIONS} />
        </div>
        <Button
          size="lg"
          fullWidth
          className="mt-4"
          onClick={handleStripePayment}
          disabled={!stripe || paying === "wallet"}
          loading={paying === "card"}
        >
          Pay ${amount}
        </Button>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <IconTile icon={Wallet} tone="neutral" />
            <div>
              <h2 className="text-base font-semibold text-ink">Wallet</h2>
              <p className="text-sm text-muted">
                Balance <span className="tabular font-medium text-ink">${walletBalance.toFixed(2)}</span>
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={handleWalletPayment}
            disabled={walletShort || paying === "card"}
            loading={paying === "wallet"}
          >
            Pay with wallet
          </Button>
        </div>
        {walletShort ? (
          <p className="mt-3 text-xs text-muted">Your wallet balance doesn't cover this reservation.</p>
        ) : null}
      </Card>
    </Page>
  );
}
