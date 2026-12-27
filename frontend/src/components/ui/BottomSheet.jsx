import { useState } from "react";

// Responsive overlay panel placed inside a `relative` parent (the map).
// - phones/tablets: bottom sheet with a drag-handle-style toggle. `peek` is always visible, `children` collapse.
// - desktop (lg+): floating side panel on the left with everything visible.
export function BottomSheet({ open, label, peek, children }) {
  const [collapsed, setCollapsed] = useState(false);
  if (!open) return null;

  return (
    <section
      aria-label={label}
      className={
        "absolute inset-x-0 bottom-0 z-20 flex max-h-[75%] animate-slide-up flex-col rounded-t-sheet border border-line bg-white shadow-float " +
        "lg:inset-x-auto lg:bottom-4 lg:left-4 lg:top-[4.75rem] lg:max-h-none lg:w-96 lg:rounded-2xl"
      }
    >
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand details" : "Collapse details"}
        className="flex w-full shrink-0 justify-center pb-1 pt-3 lg:hidden"
      >
        <span className="h-1 w-10 rounded-full bg-line" />
      </button>

      <div className="shrink-0">{peek}</div>

      <div className={`min-h-0 flex-1 flex-col ${collapsed ? "hidden lg:flex" : "flex"}`}>{children}</div>
    </section>
  );
}
