import { NavLink, useNavigate } from "react-router-dom";
import { createElement, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { CalendarClock, History, LayoutDashboard, LogIn, LogOut, Map, Settings } from "lucide-react";
import { Logo } from "./ui/Logo";
import { Button } from "./ui/Button";
import { ConfirmDialog } from "./ui/ConfirmDialog";

const LINKS = [
  { to: "/", label: "Map", icon: Map, end: true },
  { to: "/reserve", label: "Reserve", icon: CalendarClock },
  { to: "/check", label: "Check-In", icon: LogIn },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
];

const ADMIN_LINK = { to: "/admin", label: "Admin", icon: LayoutDashboard };

function readUser() {
  const token = localStorage.getItem("token");
  if (!token) return { name: "User", isAdmin: false };
  try {
    const decoded = jwtDecode(token);
    return { name: decoded.email?.split("@")[0] || "User", isAdmin: decoded.role === "admin" };
  } catch {
    return { name: "User", isAdmin: false };
  }
}

export const Navbar = () => {
  const user = useMemo(readUser, []);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    setConfirmOpen(false);
    navigate("/signin");
  };

  const links = user.isAdmin ? [...LINKS, ADMIN_LINK] : LINKS;

  const desktopLink = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive ? "bg-brand-tint text-brand-text" : "text-ink-2 hover:bg-field hover:text-ink"
    }`;

  const tabLink = ({ isActive }) =>
    `flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[11px] font-semibold transition-colors ${
      isActive ? "text-brand-text" : "text-muted hover:text-ink"
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 h-14 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <NavLink to="/" aria-label="ParkSmart home">
            <Logo />
          </NavLink>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, icon, end }) => (
              <NavLink key={to} to={to} end={end} className={desktopLink}>
                {createElement(icon, { className: "h-4 w-4", strokeWidth: 1.75, "aria-hidden": "true" })}
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-bold uppercase text-white"
              >
                {user.name.charAt(0)}
              </span>
              <span className="hidden max-w-[10rem] truncate sm:inline">{user.name}</span>
            </span>
            <Button variant="ghost" size="sm" icon aria-label="Log out" onClick={() => setConfirmOpen(true)}>
              <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Main"
        className="pb-safe fixed inset-x-0 bottom-0 z-50 flex min-h-[3.5rem] border-t border-line bg-white/95 backdrop-blur md:hidden"
      >
        {links.map(({ to, label, icon, end }) => (
          <NavLink key={to} to={to} end={end} className={tabLink}>
            {createElement(icon, { className: "h-5 w-5", strokeWidth: 1.75, "aria-hidden": "true" })}
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <ConfirmDialog
        open={confirmOpen}
        title="Log out?"
        message="You'll need to sign in again to reserve or manage a spot."
        confirmLabel="Log out"
        tone="danger"
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
};
