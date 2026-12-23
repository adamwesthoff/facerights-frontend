import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, Database } from 'lucide-react'
import { scan as scanApi, legal as legalApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { COMPANIES, JURISDICTIONS } from '../data/companies'
import RiskBadge from '../components/RiskBadge'

export default function ScanResults() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [scanning, setScanning] = useState(true)
  const [scanResults, setScanResults] = useState([])
  const [sentRequests, setSentRequests] = useState({})
  const [sendingFor, setSendingFor] = useState(null)
  const [scanError, setScanError] = useState('')

  const jurisdiction = user?.state && JURISDICTIONS[user.state]

  useEffect(() => {
    scanApi.run()
      .then((res) => setScanResults(res.data.results || []))
      .catch((err) => {
        if (err.response?.data?.detail === 'face_consent_required') {
          navigate('/verify-selfie')
          return
        }
        setScanError(err.response?.data?.detail || 'The scan could not be completed.')
        setScanResults([])
      })
      .finally(() => setScanning(false))
  }, [])

  const handleSendRemoval = async (companyName) => {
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

  if (scanning) {
    return (
      <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center px-4">
        <div className="flex gap-2 mb-12">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`h-1.5 rounded-full ${s === 3 ? 'w-8 bg-cyan-400' : 'w-4 bg-cyan-400/40'}`} />
          ))}
        </div>

        <div className="text-center mb-8">
          <p className="text-sm font-mono text-amber-400 mb-4 animate-pulse-glow">Scanning for this face</p>
          <h2 className="text-4xl md:text-5xl font-bold text-amber-400">possible matches.</h2>
          {jurisdiction && (
            <p className="text-gray-400 mt-3 font-mono text-sm">
              <span className="text-cyan-400">General privacy inquiry</span> · Jurisdiction context: {user?.state}, USA
            </p>
          )}
        </div>

        <div className="w-64 space-y-3">
          {['Data brokers', 'Surveillance databases', 'Ad networks', 'Public records'].map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <div className="flex-1 h-1 bg-navy-600 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-400 rounded-full animate-pulse"
                  style={{ width: `${30 + i * 18}%`, animationDelay: `${i * 0.3}s` }}
                />
              </div>
              <span className="text-xs font-mono text-gray-500 w-32">{label}</span>
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs font-mono text-gray-600">This may take up to 60 seconds</p>
      </div>
    )
  }

  if (scanError) {
    return (
      <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md">
          <h2 className="text-3xl font-bold text-white mb-3">Scan unavailable</h2>
          <p className="text-gray-400 mb-8">{scanError}</p>
          <button onClick={() => navigate('/dashboard')} className="btn-cyan justify-center">
            Go to dashboard
          </button>
        </div>
      </div>
    )
  }

  const webMatches = scanResults.filter((r) => r.match_found)
  const knownHolders = COMPANIES

  return (
    <>
      <div className="min-h-screen bg-navy-900 px-4 py-8 md:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-2 mb-6 justify-center">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-1.5 rounded-full ${s === 3 ? 'w-8 bg-cyan-400' : 'w-4 bg-cyan-400/40'}`} />
            ))}
          </div>

          {jurisdiction && (
            <p className="text-center text-sm font-mono text-gray-400 mb-8">
              <span className="text-cyan-400">{jurisdiction.statute}</span> applies · Jurisdiction: {user?.state}, USA
            </p>
          )}

          {/* Found on open web */}
          <div className="mb-8">
            <h2 className="flex items-center gap-2 text-sm font-mono font-bold tracking-widest text-red-400 uppercase mb-4">
              <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
              Found on the open web — {webMatches.length} sites
            </h2>

            {webMatches.length === 0 ? (
              <div className="card p-6 text-center text-gray-500 font-mono text-sm">
                No face matches found on scanned sites.
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {webMatches.map((result) => (
                  <div key={result.id} className="card p-4 flex items-center gap-4">
                    {result.image_url ? (
                      <img src={result.image_url} alt="" className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-navy-600 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold">{result.broker_name}</p>
                      <p className="text-gray-500 text-sm">Data Broker</p>
                      <p className="text-cyan-400 text-xs font-mono mt-0.5">Possible face match — review required</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <RiskBadge level={result.risk_level} />
                      <button
                        onClick={() => handleSendRemoval(result.broker_name)}
                        disabled={sentRequests[result.broker_name] || sendingFor === result.broker_name}
                        className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold transition-colors ${
                          sentRequests[result.broker_name]
                            ? 'bg-navy-600 text-gray-400 cursor-default'
                            : 'bg-cyan-400 text-navy-900 hover:bg-cyan-500'
                        }`}
                      >
                        <Send className="w-3.5 h-3.5" />
                        {sentRequests[result.broker_name] ? 'Sent' : 'Send Privacy Request'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-center text-sm text-gray-500 mb-2">
            Open-web matches require source review. Legal requests only ask organizations to verify, disclose, or delete applicable data.{' '}
            <span className="text-cyan-400">You control which requests get sent.</span>
          </p>

          {/* Known data holders */}
          <div className="mt-8">
            <h2 className="flex items-center gap-2 text-sm font-mono font-bold tracking-widest text-amber-400 uppercase mb-2">
              <Database className="w-4 h-4" />
              Listed Organizations — {knownHolders.length} companies
            </h2>
            <p className="text-gray-500 text-sm mb-4">These organizations are listed for privacy requests. Listing one does not assert that it holds your data.</p>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {knownHolders.map((company) => (
                <div key={company.name} className="card p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold">{company.name}</p>
                    <p className="text-gray-500 text-sm">{company.category}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <RiskBadge level={company.risk} />
                    <button
                      onClick={() => handleSendRemoval(company.name)}
                      disabled={sentRequests[company.name] || sendingFor === company.name}
                      className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold transition-colors ${
                        sentRequests[company.name]
                          ? 'bg-navy-600 text-gray-400 cursor-default'
                          : 'bg-cyan-400 text-navy-900 hover:bg-cyan-500'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      {sentRequests[company.name] ? 'Sent' : 'Send Privacy Request'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="btn-cyan w-full justify-center mt-8"
          >
            Go to my dashboard
          </button>
        </div>
      </div>

    </>
  )
}
