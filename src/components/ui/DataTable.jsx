// columns: [{ key, label, render? }]. rows: array. actions?: (row) => ReactNode.
export default function DataTable({ columns, rows, actions, empty = 'Sin datos.' }) {
  if (!rows || rows.length === 0)
    return <div className="card p-6 text-sm text-[var(--color-muted)]">{empty}</div>
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)] text-left text-[var(--color-muted)]">
            {columns.map((c) => <th key={c.key} className="px-5 py-3 font-semibold">{c.label}</th>)}
            {actions && <th className="px-5 py-3" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-[var(--color-border)] transition-colors last:border-0 hover:bg-[var(--color-surface-2)]">
              {columns.map((c) => <td key={c.key} className="px-5 py-3">{c.render ? c.render(row) : row[c.key]}</td>)}
              {actions && <td className="px-5 py-3 text-right">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
