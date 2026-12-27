import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { SuccessIllustration } from "../components/ui/illustrations";

export default function PaymentSuccess() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-7rem)] max-w-sm flex-col items-center justify-center px-6 pb-20 text-center md:min-h-[calc(100dvh-3.5rem)] md:pb-0">
      <SuccessIllustration className="h-44 w-auto" />
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">You're all set</h1>
      <p className="mt-2 text-sm text-muted">
        Your parking spot is reserved and your payment is confirmed.
      </p>
      <div className="mt-8 flex w-full flex-col gap-2">
        <Button as={Link} to="/check" size="lg" fullWidth>
          Go to check-in
        </Button>
        <Button as={Link} to="/" variant="outline" size="lg" fullWidth>
          Back to map
        </Button>
      </div>
    </main>
  );
}
