import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Clock, Mail, AlertCircle } from 'lucide-react'
import { legal as legalApi } from '../api/client'
import { COMPANIES } from '../data/companies'
import RiskBadge from '../components/RiskBadge'

const STATUS_CONFIG = {
  sent: { label: 'Submitted', cls: 'text-cyan-400 border-cyan-400/40 bg-cyan-400/5' },
  pending: { label: 'Pending', cls: 'text-amber-400 border-amber-400/40 bg-amber-400/5' },
  completed: { label: 'Response confirmed', cls: 'text-green-400 border-green-400/40 bg-green-400/5' },
  overdue: { label: 'Overdue', cls: 'text-red-400 border-red-400/40 bg-red-400/5' },
}

export default function RequestDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [req, setReq] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [followUpLoading, setFollowUpLoading] = useState(false)
  const [followUpMessage, setFollowUpMessage] = useState('')

  useEffect(() => {
    legalApi.getRequest(id)
      .then((res) => setReq(res.data))
      .catch(() => setError('Request not found.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <p className="text-gray-500 font-mono animate-pulse">Loading...</p>
      </div>
    )
  }

  if (error || !req) {
    return (
      <div className="max-w-4xl mx-auto card p-8 text-center">
        <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="text-gray-300">{error || 'Request not found.'}</p>
        <button onClick={() => navigate('/requests')} className="btn-cyan mt-4">
          Back to requests
        </button>
      </div>
    )
  }

  const company = COMPANIES.find((c) => c.name === req.company_name)
  const statusCfg = STATUS_CONFIG[req.status] || STATUS_CONFIG.sent

  const sendCorrectedFollowUp = async () => {
    setFollowUpLoading(true)
    setFollowUpMessage('')
    try {
      await legalApi.sendFollowUp(req.company_name)
      setFollowUpMessage('Corrected follow-up submitted.')
    } catch (err) {
      setFollowUpMessage(err.response?.data?.detail || 'The corrected follow-up could not be submitted.')
    } finally {
      setFollowUpLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate('/requests')}
        className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        My Requests
      </button>

      {/* Title row */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white">{req.company_name}</h1>
          <p className="text-gray-500 font-mono text-sm mt-1">Ref: {req.reference_number}</p>
        </div>
        <span className={`text-sm font-mono font-bold border px-3 py-1 rounded ${statusCfg.cls}`}>
          {statusCfg.label}
        </span>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Legal notice (2/3 width) */}
        <div className="md:col-span-2 card p-6">
          <div className="mb-4 border border-amber-500/30 bg-amber-500/5 rounded-lg p-3 text-xs text-amber-200 leading-relaxed">
            This is a privacy/data-information request, not legal advice and not a finding of misconduct or violation.
            State-specific legal rights and deadlines must be reviewed against current law before reliance.
          </div>
          <h2 className="text-xs font-mono font-bold tracking-widest text-gray-400 uppercase mb-4">
            Privacy Request
          </h2>
          <pre className="text-xs font-mono text-gray-300 leading-relaxed whitespace-pre-wrap break-words">
            {req.email_body || 'No email content available.'}
          </pre>
        </div>

        {/* Sidebar (1/3 width) */}
        <div className="space-y-4">
          {/* Timeline */}
          <div className="card p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold tracking-widest text-gray-400 uppercase">Timeline</h3>
            <TimelineItem
              icon={<Mail className="w-3.5 h-3.5 text-cyan-400" />}
              label="Request submitted"
              date={req.sent_at}
            />
            {req.deadline_at && req.statute !== 'General Privacy Principles' && (
              <TimelineItem
                icon={<Clock className="w-3.5 h-3.5 text-amber-400" />}
                label={`Response tracking (${req.statute || 'General privacy principles'})`}
                date={req.deadline_at}
                highlight={req.status === 'overdue'}
              />
            )}
            {req.responded_at && (
              <TimelineItem
                icon={<Clock className="w-3.5 h-3.5 text-green-400" />}
                label="Responded"
                date={req.responded_at}
              />
            )}
          </div>

          {/* Company info */}
          {company && (
            <div className="card p-5 space-y-3">
              <h3 className="text-xs font-mono font-bold tracking-widest text-gray-400 uppercase">Listed Organization</h3>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-white font-semibold text-sm">{company.name}</p>
                  <p className="text-gray-500 text-xs font-mono mt-0.5">{company.category}</p>
                </div>
                <RiskBadge level={company.risk} />
              </div>
              {company.dpoEmail && (
                <div>
                  <p className="text-xs text-gray-500 font-mono mb-1">DPO Contact</p>
                  <p className="text-xs text-cyan-400 font-mono">{company.dpoEmail}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-500 font-mono mb-1">Potentially relevant laws — not asserted</p>
                <div className="flex flex-wrap gap-1">
                  {company.laws.map((law) => (
                    <span key={law} className="text-xs font-mono text-cyan-400 border border-cyan-400/20 px-2 py-0.5 rounded">
                      {law}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-mono mb-1">Response Uncertainty</p>
                <p className={`text-xs font-mono ${
                  company.removalDifficulty === 'Hard' ? 'text-red-400' :
                  company.removalDifficulty === 'Moderate' ? 'text-amber-400' : 'text-green-400'
                }`}>
                  {company.removalDifficulty}
                </p>
              </div>
              {req.company_name === 'Pimeyes' && (
                <div className="pt-2 border-t border-navy-700 space-y-2">
                  <button
                    type="button"
                    onClick={sendCorrectedFollowUp}
                    disabled={followUpLoading}
                    className="btn-cyan w-full justify-center text-xs"
                  >
                    {followUpLoading ? 'Submitting...' : 'Send corrected follow-up'}
                  </button>
                  {followUpMessage && (
                    <p className="text-xs text-gray-400">{followUpMessage}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function TimelineItem({ icon, label, date, highlight }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 flex-shrink-0">{icon}</div>
      <div>
        <p className={`text-xs font-mono ${highlight ? 'text-red-400' : 'text-gray-300'}`}>{label}</p>
        <p className="text-xs text-gray-600 font-mono">{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
      </div>
    </div>
  )
}
