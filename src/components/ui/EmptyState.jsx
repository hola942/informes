export default function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className="card p-10 text-center">
      <p className="mb-1 font-semibold">{title}</p>
      {text && <p className="mb-4 text-sm text-[var(--color-muted)]">{text}</p>}
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn-primary">{actionLabel}</button>
      )}
    </div>
  )
}
