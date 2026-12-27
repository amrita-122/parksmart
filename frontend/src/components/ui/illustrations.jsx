// Small flat illustrations in the brand palette (coral, ink, teal, soft grey). Decorative only.
const CORAL = "#EB4A41";
const INK = "#1F2430";
const TEAL = "#2BB3A3";
const SOFT = "#F1F2F6";
const WHITE = "#FFFFFF";

function Svg({ className = "h-36 w-auto", children }) {
  return (
    <svg viewBox="0 0 200 150" className={className} fill="none" aria-hidden="true">
      {children}
    </svg>
  );
}

// Car with a location pin: used on the auth screens.
export function CarPinIllustration({ className = "h-48 w-auto" }) {
  return (
    <Svg className={className}>
      <circle cx="100" cy="82" r="62" fill={SOFT} />
      <circle cx="38" cy="38" r="4" fill={CORAL} opacity=".35" />
      <circle cx="168" cy="52" r="3" fill={TEAL} opacity=".6" />
      <circle cx="156" cy="124" r="5" fill={CORAL} opacity=".2" />
      {/* pin */}
      <path d="M100 14c-11 0-20 8.4-20 19 0 14 20 32 20 32s20-18 20-32c0-10.600-9-19-20-19z" fill={INK} />
      <circle cx="100" cy="33" r="7.500" fill={WHITE} />
      {/* shadow */}
      <ellipse cx="100" cy="128" rx="52" ry="5" fill={INK} opacity=".08" />
      {/* car body */}
      <path d="M44 112v-14c0-4 2.500-7 6-8l14-4 14-16c2-2.500 5-4 8-4h30c3 0 6 1.500 8 4l12 16 14 4c3.500 1 6 4 6 8v14c0 2-1.500 3.500-3.500 3.500H47.500C45.500 115.500 44 114 44 112z" fill={CORAL} />
      <path d="M86 76h26l11 14H75l11-14z" fill={WHITE} opacity=".9" />
      <path d="M98 76v14" stroke={CORAL} strokeWidth="3" />
      <circle cx="70" cy="116" r="10" fill={INK} />
      <circle cx="70" cy="116" r="4" fill={WHITE} />
      <circle cx="132" cy="116" r="10" fill={INK} />
      <circle cx="132" cy="116" r="4" fill={WHITE} />
      <rect x="150" y="98" width="8" height="5" rx="2.500" fill="#FFD9A0" />
    </Svg>
  );
}

// Document with a magnifier: empty lists.
export function EmptyListIllustration({ className }) {
  return (
    <Svg className={className}>
      <circle cx="100" cy="76" r="56" fill={SOFT} />
      <g transform="rotate(-6 96 72)">
        <rect x="64" y="34" width="64" height="80" rx="10" fill={WHITE} stroke="#E3E6EC" strokeWidth="2" />
        <rect x="76" y="50" width="30" height="5" rx="2.500" fill={INK} opacity=".85" />
        <rect x="76" y="64" width="40" height="4" rx="2" fill="#D9DDE5" />
        <rect x="76" y="76" width="34" height="4" rx="2" fill="#D9DDE5" />
        <rect x="76" y="88" width="24" height="4" rx="2" fill="#D9DDE5" />
      </g>
      <circle cx="132" cy="102" r="16" fill={WHITE} stroke={CORAL} strokeWidth="5" />
      <path d="M144 114l12 12" stroke={CORAL} strokeWidth="6" strokeLinecap="round" />
      <circle cx="46" cy="44" r="3.500" fill={TEAL} opacity=".6" />
      <circle cx="160" cy="40" r="4" fill={CORAL} opacity=".3" />
    </Svg>
  );
}

// Pin A to pin B route: "Tap Directions" and no-reservation states.
export function RouteIllustration({ className }) {
  return (
    <Svg className={className}>
      <circle cx="100" cy="76" r="56" fill={SOFT} />
      <path d="M56 108c30 4 20-34 50-34s22-30 40-34" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 8" />
      <circle cx="56" cy="108" r="8" fill={WHITE} stroke={INK} strokeWidth="4" />
      <path d="M146 22c-8 0-14.500 6-14.500 13.500 0 10.500 14.500 24 14.500 24s14.500-13.500 14.500-24C160.500 28 154 22 146 22z" fill={CORAL} />
      <circle cx="146" cy="35" r="5" fill={WHITE} />
      <circle cx="40" cy="52" r="3.500" fill={CORAL} opacity=".3" />
      <circle cx="166" cy="104" r="4" fill={TEAL} opacity=".6" />
    </Svg>
  );
}

// Calendar with a check: nothing booked right now.
export function CalendarIllustration({ className }) {
  return (
    <Svg className={className}>
      <circle cx="100" cy="76" r="56" fill={SOFT} />
      <rect x="58" y="42" width="84" height="76" rx="12" fill={WHITE} stroke="#E3E6EC" strokeWidth="2" />
      <path d="M58 60h84V54a12 12 0 0 0-12-12H70a12 12 0 0 0-12 12v6z" fill={CORAL} />
      <rect x="76" y="34" width="6" height="14" rx="3" fill={INK} />
      <rect x="118" y="34" width="6" height="14" rx="3" fill={INK} />
      <rect x="72" y="74" width="14" height="10" rx="3" fill="#E3E6EC" />
      <rect x="93" y="74" width="14" height="10" rx="3" fill="#E3E6EC" />
      <rect x="114" y="74" width="14" height="10" rx="3" fill="#E3E6EC" />
      <rect x="72" y="92" width="14" height="10" rx="3" fill="#E3E6EC" />
      <rect x="93" y="92" width="14" height="10" rx="3" fill={TEAL} />
      <circle cx="40" cy="48" r="3.500" fill={TEAL} opacity=".6" />
      <circle cx="162" cy="100" r="4" fill={CORAL} opacity=".3" />
    </Svg>
  );
}

// Big check badge with confetti: payment success.
export function SuccessIllustration({ className }) {
  return (
    <Svg className={className}>
      <circle cx="100" cy="76" r="56" fill={SOFT} />
      <circle cx="100" cy="76" r="34" fill={TEAL} />
      <path d="M84 77l11 11 21-23" stroke={WHITE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="46" cy="40" r="4" fill={CORAL} />
      <circle cx="158" cy="48" r="3.500" fill={INK} opacity=".7" />
      <circle cx="162" cy="108" r="5" fill={CORAL} opacity=".35" />
      <rect x="40" y="104" width="10" height="4" rx="2" fill={TEAL} transform="rotate(-30 45 106)" />
      <rect x="140" y="26" width="10" height="4" rx="2" fill={CORAL} transform="rotate(25 145 28)" />
    </Svg>
  );
}
