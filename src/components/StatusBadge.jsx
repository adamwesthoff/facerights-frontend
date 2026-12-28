const STATUS = {
  draft: { label: 'Draft', cls: 'text-gray-300 border-gray-600' },
  sent: { label: 'Sent', cls: 'text-cyan-400 border-cyan-400/40 bg-cyan-400/5' },
  pending: { label: 'Pending', cls: 'text-amber-400 border-amber-400/40 bg-amber-400/5' },
  completed: { label: 'Reply logged', cls: 'text-green-400 border-green-400/40 bg-green-400/5' },
  overdue: { label: 'Response period passed', cls: 'text-amber-400 border-amber-400/40 bg-amber-400/5' },
}

export default function StatusBadge({ status, kind }) {
  let s = STATUS[status] || { label: status, cls: 'text-gray-400 border-gray-600' }
  // A removal reminder is not a legal deadline.
  if (kind === 'removal' && status === 'overdue') s = { ...s, label: 'Time to follow up' }
  return <span className={`text-xs font-mono font-bold border px-2 py-0.5 rounded flex-shrink-0 ${s.cls}`}>{s.label}</span>
}

export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
