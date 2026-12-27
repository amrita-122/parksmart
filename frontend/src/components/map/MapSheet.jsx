import { useRef } from "react";

const ORDER = ["peek", "half", "full"];
const HEIGHTS = { half: "48%", full: "72%" };

// Mobile/tablet bottom sheet. It is a normal flex sibling BELOW the map (not an overlay), so the map
// keeps all its gestures, and the Google logo and attribution are never covered. Only the grab handle
// captures drags; the content scrolls on its own.
export function MapSheet({ snap, onSnapChange, peekHeight, label, children }) {
  const drag = useRef(null);
  const swiped = useRef(false);

  const toggle = () => onSnapChange(snap === "peek" ? "half" : "peek");

  const onPointerDown = (e) => {
    drag.current = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerUp = (e) => {
    if (drag.current == null) return;
    const dy = e.clientY - drag.current;
    drag.current = null;
    const i = ORDER.indexOf(snap);
    // A tap is handled by onClick (which also covers keyboard and assistive tech); only swipes are handled here.
    if (dy < -30) {
      swiped.current = true;
      onSnapChange(ORDER[Math.min(ORDER.length - 1, i + 1)]);
    } else if (dy > 30) {
      swiped.current = true;
      onSnapChange(ORDER[Math.max(0, i - 1)]);
    }
  };

  const onClick = () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    toggle();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      onSnapChange(ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(snap) + 1)]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      onSnapChange(ORDER[Math.max(0, ORDER.indexOf(snap) - 1)]);
    }
  };

  return (
    <section
      aria-label={label}
      style={{ height: snap === "peek" ? peekHeight : HEIGHTS[snap] }}
      className="relative z-10 flex shrink-0 flex-col overflow-hidden rounded-t-sheet border-t border-line bg-white shadow-float transition-[height] duration-200 ease-out motion-reduce:transition-none"
    >
      <button
        type="button"
        aria-label="Resize panel"
        aria-expanded={snap !== "peek"}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onClick={onClick}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={onKeyDown}
        className="flex h-8 w-full shrink-0 touch-none items-center justify-center"
      >
        <span className="h-1 w-10 rounded-full bg-line" />
      </button>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}
