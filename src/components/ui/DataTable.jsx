// columns: [{ key, label, render? }]. rows: array. actions?: (row) => ReactNode.
export default function DataTable({ columns, rows, actions, empty = 'Sin datos.' }) {
  if (!rows || rows.length === 0)
    return <p className="text-sm text-[var(--color-muted)]">{empty}</p>
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-[var(--color-border)] text-left text-[var(--color-muted)]">
          {columns.map((c) => <th key={c.key} className="py-2 pr-4 font-medium">{c.label}</th>)}
          {actions && <th className="py-2" />}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="border-b border-[var(--color-border)]/50">
            {columns.map((c) => <td key={c.key} className="py-2 pr-4">{c.render ? c.render(row) : row[c.key]}</td>)}
            {actions && <td className="py-2 text-right">{actions(row)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
