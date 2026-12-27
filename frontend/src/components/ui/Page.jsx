// Standard page container. Leaves room for the mobile bottom tab bar.
export function Page({ narrow = false, className = "", children }) {
  return (
    <main
      className={`mx-auto w-full px-4 py-6 pb-28 sm:px-6 md:pb-10 ${narrow ? "max-w-xl" : "max-w-5xl"} ${className}`}
    >
      {children}
    </main>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      {actions}
    </header>
  );
}

// Coral overline used above sections, as in the reference's section labels.
export function SectionTitle({ children, className = "" }) {
  return <h2 className={`mb-3 text-base font-semibold text-ink ${className}`}>{children}</h2>;
}
