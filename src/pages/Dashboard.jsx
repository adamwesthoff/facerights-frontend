import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Send, CheckCircle, ChevronRight, Clock, Info } from 'lucide-react'
import { legal as legalApi } from '../api/client'
import { COMPANIES } from '../data/companies'
import { useAuth } from '../context/AuthContext'

const INDUSTRY_GROUPS = [
  { label: 'Surveillance Tech', key: 'Surveillance Tech' },
  { label: 'Data Brokers', key: 'Data Broker' },
  { label: 'Identity Verif.', key: 'Identity Verification' },
  { label: 'Media Analytics', key: 'Media Analytics' },
]

function StatCard({ icon: Icon, value, label, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs font-mono text-gray-400 mt-0.5">{label}</p>
      </div>
    </div>
  )
}

function CategoryBar({ label, count, max, color }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-mono text-gray-400 w-28 flex-shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-navy-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-mono text-gray-500 w-6 text-right">{count}</span>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loadingReqs, setLoadingReqs] = useState(true)

  useEffect(() => {
    legalApi.getRequests()
      .then((res) => setRequests(res.data || []))
      .catch(() => setRequests([]))
      .finally(() => setLoadingReqs(false))
  }, [])

  const activeReqs = requests.filter((r) => r.status === 'sent' || r.status === 'pending').length
  const successReqs = requests.filter((r) => r.status === 'completed').length

  const industryCounts = INDUSTRY_GROUPS.map(({ label, key }) => ({
    label,
    count: COMPANIES.filter((c) => c.category === key).length,
  }))
  const maxCount = Math.max(...industryCounts.map((g) => g.count))

  const INDUSTRY_COLORS = [
    'bg-cyan-500',
    'bg-blue-500',
    'bg-violet-500',
    'bg-teal-500',
  ]

  const recentRequests = [...requests]
    .sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at))
    .slice(0, 5)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Privacy Request Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">
          Review your requests and explore the organization directory.
        </p>
        {user?.state && (
          <p className="text-gray-500 text-xs mt-1 font-mono">
            Selected jurisdiction: {user.state}, USA
          </p>
        )}
      </div>

      {user?.has_face_data && !user?.face_consent_current && (
        <div className="card p-4 border border-amber-500/40 text-sm text-amber-300">
          We need your consent to keep using your face data.{' '}
          <button onClick={() => navigate('/my-data')} className="underline font-bold">Review it or delete your data</button>
        </div>
      )}

      <div className="card p-4 flex items-start gap-3 border border-cyan-400/20">
        <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
        <p className="text-gray-300 text-sm leading-relaxed">
          <span className="text-white font-semibold">About the {COMPANIES.length} organizations:</span>{' '}
          They are entries in a directory you can explore or contact with a privacy inquiry. FaceRights
          has not confirmed that they have your photos or data. Being listed is not evidence of wrongdoing.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={Building2}
          value={COMPANIES.length}
          label="Organizations in Directory"
          color="bg-cyan-500/10 text-cyan-400"
        />
        <StatCard
          icon={Send}
          value={activeReqs}
          label="Active Requests"
          color="bg-amber-500/10 text-amber-400"
        />
        <StatCard
          icon={CheckCircle}
          value={successReqs}
          label="Confirmed Responses"
          color="bg-green-500/10 text-green-400"
        />
      </div>

      {/* Directory categories + recent requests side by side on desktop */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Directory categories */}
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-mono font-bold tracking-widest text-gray-300 uppercase">
            Organizations by Type
          </h2>
          <p className="text-gray-500 text-xs leading-relaxed">
            Counts of directory entries by category—not confirmed matches or data holders.
          </p>
          <div className="space-y-3 pt-1">
            {industryCounts.map(({ label, count }, i) => (
              <CategoryBar
                key={label}
                label={label}
                count={count}
                max={maxCount}
                color={INDUSTRY_COLORS[i % INDUSTRY_COLORS.length]}
              />
            ))}
          </div>
          <button
            onClick={() => navigate('/discover')}
            className="mt-2 text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            Browse directory <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Recent requests */}
        <div className="card p-6">
          <h2 className="text-sm font-mono font-bold tracking-widest text-gray-300 uppercase mb-4">
            Recent Requests
          </h2>
          {loadingReqs ? (
            <p className="text-gray-600 font-mono text-sm animate-pulse">Loading...</p>
          ) : recentRequests.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-gray-500 text-sm">No requests sent yet.</p>
              <button
                onClick={() => navigate('/discover')}
                className="mt-3 text-xs font-mono text-cyan-400 hover:text-cyan-300"
              >
                Browse organizations →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentRequests.map((req) => (
                <button
                  key={req.id}
                  onClick={() => navigate(`/requests/${req.id}`)}
                  className="w-full flex items-center gap-3 text-left hover:bg-navy-700/50 rounded-lg px-2 py-1.5 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{req.company_name}</p>
                    <p className="text-gray-500 text-xs font-mono mt-0.5">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {new Date(req.sent_at).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </button>
              ))}
              {requests.length > 5 && (
                <button
                  onClick={() => navigate('/requests')}
                  className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 mt-2"
                >
                  View all {requests.length} requests <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick action */}
      <div className="card p-6 flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="flex-1">
          <h3 className="text-white font-semibold">Explore the organization directory</h3>
          <p className="text-gray-400 text-sm mt-1">
            You can ask an organization whether it holds data about you. A listing does not mean it has your data,
            and a request does not guarantee removal.
          </p>
        </div>
        <button
          onClick={() => navigate('/discover')}
          className="btn-cyan flex-shrink-0"
        >
          Browse Directory
        </button>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    sent: { label: 'Submitted', cls: 'text-cyan-400 border-cyan-400/40' },
    pending: { label: 'Pending', cls: 'text-amber-400 border-amber-400/40' },
    completed: { label: 'Response confirmed', cls: 'text-green-400 border-green-400/40' },
    overdue: { label: 'Overdue', cls: 'text-red-400 border-red-400/40' },
  }
  const s = map[status] || { label: status, cls: 'text-gray-400 border-gray-600' }
  return (
    <span className={`text-xs font-mono border px-2 py-0.5 rounded flex-shrink-0 ${s.cls}`}>
      {s.label}
    </span>
  )
}
