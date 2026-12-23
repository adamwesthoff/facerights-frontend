import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Send } from 'lucide-react'
import { legal as legalApi } from '../api/client'
import { COMPANIES } from '../data/companies'
import RiskBadge from '../components/RiskBadge'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'documented', label: 'Organization Profiles' },
  { key: 'likely', label: 'Identity or Property Profiles' },
  { key: 'critical', label: 'Priority Review' },
]

export default function Discover() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [sentRequests, setSentRequests] = useState({})
  const [sendingFor, setSendingFor] = useState(null)

  const handleSend = async (companyName) => {
    setSendingFor(companyName)
    try {
      await legalApi.sendRequest(companyName)
      setSentRequests((prev) => ({ ...prev, [companyName]: true }))
    } catch (err) {
      if (err.response?.status === 409) {
        setSentRequests((prev) => ({ ...prev, [companyName]: true }))
      } else if (err.response?.status === 403 && err.response?.data?.detail === 'verify_live_selfie') {
        navigate('/verify-selfie')
      } else {
        alert(err.response?.data?.detail || 'The request was not sent. Please try again.')
      }
    } finally {
      setSendingFor(null)
    }
  }

  const filtered = COMPANIES.filter((c) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'critical' ? c.risk === 'critical' : c.violationType === filter)
    const matchesQuery =
      !query ||
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
    return matchesFilter && matchesQuery
  })

  return (
    <>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Discover Organizations</h1>
          <p className="text-gray-400 text-sm mt-1 font-mono">
            {COMPANIES.length} organizations listed for privacy requests
          </p>
        </div>

        {/* Filter + search */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold transition-colors border ${
                  filter === key
                    ? 'bg-cyan-400 text-navy-900 border-cyan-400'
                    : 'border-navy-600 text-gray-400 hover:border-cyan-400/50 hover:text-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative sm:ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input
              className="input-field pl-9 py-1.5 text-sm w-full sm:w-56"
              placeholder="Search companies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Count */}
        <p className="text-xs font-mono text-gray-500">
          Showing {filtered.length} of {COMPANIES.length} companies
        </p>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="card p-10 text-center text-gray-500 font-mono text-sm">
            No companies match your filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((company) => (
              <CompanyCard
                key={company.name}
                company={company}
                sent={!!sentRequests[company.name]}
                sending={sendingFor === company.name}
                onSend={() => handleSend(company.name)}
              />
            ))}
          </div>
        )}
      </div>

    </>
  )
}

function CompanyCard({ company, sent, sending, onSend }) {
  return (
    <div className="card p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-white font-semibold truncate">{company.name}</p>
          <p className="text-gray-500 text-xs font-mono mt-0.5">{company.category}</p>
        </div>
        <RiskBadge level={company.risk} />
      </div>

      <p className="text-gray-400 text-xs leading-relaxed line-clamp-3">
        Listed organization. FaceRights does not verify that this organization holds or has processed your data.
      </p>

      <div className="flex flex-wrap gap-1.5">
        {company.dataTypes.map((dt) => (
          <span key={dt} className="text-xs font-mono text-gray-500 border border-navy-600 px-2 py-0.5 rounded-full">
            {dt}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {company.laws.map((law) => (
          <span key={law} className="text-xs font-mono text-cyan-400 border border-cyan-400/20 px-2 py-0.5 rounded">
            {law}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-navy-700">
        <span className={`text-xs font-mono ${
          company.removalDifficulty === 'Hard' ? 'text-red-400' :
          company.removalDifficulty === 'Moderate' ? 'text-amber-400' : 'text-green-400'
        }`}>
          {company.removalDifficulty} removal
        </span>
        <button
          onClick={onSend}
          disabled={sent || sending}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-colors ${
            sent
              ? 'bg-navy-700 text-gray-500 cursor-default'
              : 'bg-cyan-400 text-navy-900 hover:bg-cyan-500'
          }`}
        >
          <Send className="w-3 h-3" />
          {sent ? 'Sent' : sending ? 'Sending...' : 'Send Privacy Request'}
        </button>
      </div>
    </div>
  )
}
