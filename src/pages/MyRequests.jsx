import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, FileText } from 'lucide-react'
import { legal as legalApi } from '../api/client'
import StatusBadge, { formatDate } from '../components/StatusBadge'

export default function MyRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    legalApi.getRequests().then((res) => setRequests(res.data || [])).catch(() => setRequests([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Requests</h1>
        <p className="text-gray-400 text-sm mt-1 font-mono">{requests.length} request{requests.length !== 1 ? 's' : ''}</p>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-gray-500 font-mono text-sm animate-pulse">Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className="card p-10 text-center space-y-3">
          <FileText className="w-10 h-10 text-gray-600 mx-auto" />
          <p className="text-gray-400 font-medium">No requests yet</p>
          <button onClick={() => navigate('/discover')} className="btn-cyan mt-2">Pick a company</button>
        </div>
      ) : (
        <div className="space-y-2">
          {requests.map((req) => (
            <button key={req.id} onClick={() => navigate(`/requests/${req.id}`)} className="w-full card p-4 flex items-center gap-4 text-left hover:border-navy-500">
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold truncate">{req.company_name}</p>
                <p className="text-gray-500 text-xs font-mono mt-1">Ref: {req.reference_number} · {req.statute}</p>
                <p className="text-gray-600 text-xs font-mono mt-0.5">{req.sent_at ? `Sent ${formatDate(req.sent_at)}` : 'Not sent yet'}</p>
              </div>
              <StatusBadge status={req.status} kind={req.kind} />
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
