import { Link } from "react-router-dom";
import { Logo } from "./ui/Logo";
import { CarPinIllustration } from "./ui/illustrations";

// Shared shell for sign in / sign up: illustration panel on md+, stacked on phones.
export function AuthLayout({ title, subtitle, footerText, footerLink, footerLabel, children }) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-brand-tint p-10 md:flex">
        <Logo />
        <div className="mx-auto max-w-sm text-center">
          <CarPinIllustration className="mx-auto h-56 w-auto" />
          <h2 className="mt-6 text-2xl font-bold tracking-tight text-ink">Find a spot before you arrive.</h2>
          <p className="mt-2 text-sm text-ink-2">
            See what's free nearby, reserve it, and pay in a few taps.
          </p>
        </div>
        <p className="text-xs text-muted">ParkSmart</p>
      </aside>

      <main className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <Logo className="mb-8 md:hidden" />
          <h1 className="text-3xl font-bold tracking-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-8 text-center text-sm text-muted">
            {footerText}{" "}
            <Link to={footerLink} className="font-semibold text-brand-text hover:underline">
              {footerLabel}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-faint" aria-hidden="true">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
