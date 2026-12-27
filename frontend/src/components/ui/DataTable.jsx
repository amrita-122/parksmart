// Simple responsive table: scrolls horizontally on small screens instead of overflowing the page.
// columns: [{ key, header, render?(row), className? }]
export function DataTable({ columns, rows, rowKey = "_id", empty = "Nothing here yet." }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-card shadow-soft">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-page/60">
            {columns.map((c) => (
              <th key={c.key} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-muted">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row[rowKey]} className="border-b border-line last:border-0 hover:bg-page/60">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-ink ${c.className || ""}`}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
