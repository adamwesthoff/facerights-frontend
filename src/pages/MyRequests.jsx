import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, ChevronRight, FileText } from 'lucide-react'
import { legal as legalApi } from '../api/client'

const STATUS_CONFIG = {
  sent: { label: 'Submitted', cls: 'text-cyan-400 border-cyan-400/40 bg-cyan-400/5' },
  pending: { label: 'Pending', cls: 'text-amber-400 border-amber-400/40 bg-amber-400/5' },
  completed: { label: 'Response confirmed', cls: 'text-green-400 border-green-400/40 bg-green-400/5' },
  overdue: { label: 'Overdue', cls: 'text-red-400 border-red-400/40 bg-red-400/5' },
}

function StatusBadge({ status }) {
  const s = STATUS_CONFIG[status] || { label: status, cls: 'text-gray-400 border-gray-600' }
  return (
    <span className={`text-xs font-mono font-bold border px-2 py-0.5 rounded ${s.cls}`}>
      {s.label}
    </span>
  )
}

function daysUntil(dateStr) {
  if (!dateStr) return null
  const diff = Math.ceil((new Date(dateStr) - Date.now()) / (1000 * 60 * 60 * 24))
  return diff
}

export default function MyRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    legalApi.getRequests()
      .then((res) => setRequests(res.data || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false))
  }, [])

  const byStatus = {
    overdue: requests.filter((r) => r.status === 'overdue'),
    sent: requests.filter((r) => r.status === 'sent'),
    pending: requests.filter((r) => r.status === 'pending'),
    completed: requests.filter((r) => r.status === 'completed'),
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Requests</h1>
        <p className="text-gray-400 text-sm mt-1 font-mono">
          {requests.length} privacy request{requests.length !== 1 ? 's' : ''} submitted
        </p>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-gray-500 font-mono text-sm animate-pulse">
          Loading requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="card p-10 text-center space-y-3">
          <FileText className="w-10 h-10 text-gray-600 mx-auto" />
          <p className="text-gray-400 font-medium">No requests submitted yet</p>
          <p className="text-gray-500 text-sm">Go to Discover to submit your first privacy request.</p>
          <button
            onClick={() => navigate('/discover')}
            className="btn-cyan mt-2"
          >
            Discover companies
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(byStatus).map(([status, reqs]) => {
            if (reqs.length === 0) return null
            return (
              <div key={status}>
                <h2 className="text-xs font-mono font-bold tracking-widest text-gray-500 uppercase mb-3 flex items-center gap-2">
                  <StatusBadge status={status} />
                  <span>— {reqs.length} request{reqs.length !== 1 ? 's' : ''}</span>
                </h2>
                <div className="space-y-2">
                  {reqs.map((req) => (
                    <RequestRow
                      key={req.id}
                      req={req}
                      onClick={() => navigate(`/requests/${req.id}`)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function RequestRow({ req, onClick }) {
  const days = daysUntil(req.deadline_at)
  return (
    <button
      onClick={onClick}
      className="w-full card p-4 flex items-center gap-4 text-left hover:border-navy-500 transition-colors"
    >
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold truncate">{req.company_name}</p>
        <div className="flex items-center gap-3 mt-1">
          <p className="text-gray-500 text-xs font-mono">
            Ref: {req.reference_number}
          </p>
          {req.statute && (
            <span className="text-xs font-mono text-cyan-400">{req.statute}</span>
          )}
        </div>
        <p className="text-gray-600 text-xs font-mono mt-0.5 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          Submitted {new Date(req.sent_at).toLocaleDateString()}
          {days !== null && req.status === 'sent' && req.statute !== 'General Privacy Principles' && (
            <span className={`ml-2 ${days < 7 ? 'text-red-400' : 'text-gray-500'}`}>
              · {days > 0 ? `${days}d remaining` : 'deadline passed'}
            </span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <StatusBadge status={req.status} />
        <ChevronRight className="w-4 h-4 text-gray-600" />
      </div>
    </button>
  )
}
