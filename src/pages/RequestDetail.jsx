import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, Copy, Check, Mail, ExternalLink } from 'lucide-react'
import { legal as legalApi, errorText } from '../api/client'
import { COMPANIES } from '../data/companies'
import StatusBadge, { formatDate } from '../components/StatusBadge'

export default function RequestDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [req, setReq] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    legalApi.getRequest(id).then((res) => setReq(res.data)).catch(() => setError('Request not found.'))
  }, [id])

  const back = (
    <button onClick={() => navigate('/requests')} className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm">
      <ChevronLeft className="w-4 h-4" /> My Requests
    </button>
  )

  if (!req) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {back}
        <p className="text-gray-500 font-mono">{error || 'Loading...'}</p>
      </div>
    )
  }

  const company = COMPANIES.find((c) => c.name === req.company_name)
  const isDraft = req.status === 'draft'
  const asksDeletion = req.email_body.includes('delete my')
  const subject = `Privacy request (${req.reference_number})`

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      setReq((await action()).data)
      setCopied(false)
    } catch (err) {
      const detail = errorText(err, 'That did not save. Please try again.')
      setError(detail === 'terms_required' ? 'Please accept the terms at the top of the page first.' : detail)
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${req.email_body}`)
      setCopied(true)
    } catch {
      setError('Copy failed. Select the text and copy it yourself.')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {back}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white">{req.company_name}</h1>
          <p className="text-gray-500 font-mono text-sm mt-1">Ref: {req.reference_number}</p>
        </div>
        <StatusBadge status={req.status} />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 card p-6 space-y-4">
          <p className="border border-amber-500/30 bg-amber-500/5 rounded-lg p-3 text-xs text-amber-200 leading-relaxed">
            {isDraft ? 'This has not been sent. Read it, make sure it is true, and send it from your own email. ' : ''}
            This is not legal advice. The law mentioned may not cover this company, and laws change.
          </p>
          <pre className="text-xs font-mono text-gray-300 leading-relaxed whitespace-pre-wrap break-words">{req.email_body}</pre>
        </div>

        <div className="space-y-4">
          {isDraft && (
            <div className="card p-5 space-y-3">
              <label className="flex items-start gap-3 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" className="mt-1 accent-cyan-400" checked={asksDeletion} disabled={busy} onChange={(e) => run(() => legalApi.prepare(req.company_name, e.target.checked))} />
                <span>Also ask them to delete my data</span>
              </label>
              <button onClick={copy} className="btn-cyan w-full justify-center text-sm">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
              </button>
              {req.dpo_email && (
                <a href={`mailto:${encodeURIComponent(req.dpo_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(req.email_body)}`} className="btn-cyan w-full justify-center text-sm">
                  <Mail className="w-4 h-4" /> Open in email
                </a>
              )}
              <button onClick={() => run(() => legalApi.markSent(req.id))} disabled={busy} className="w-full border border-navy-500 text-gray-300 text-sm px-4 py-2 rounded hover:border-gray-500 disabled:opacity-40">
                I sent it
              </button>
            </div>
          )}

          <div className="card p-5 space-y-2 text-xs font-mono">
            {req.dpo_email && <p className="text-gray-400 break-all">Email: <span className="text-cyan-400">{req.dpo_email}</span></p>}
            {company && (
              <a href={company.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-cyan-400 underline">
                Their privacy page or form <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <p className="text-gray-500">Check the address there before sending.</p>
            {req.sent_at && <p className="text-gray-300">Sent: {formatDate(req.sent_at)}</p>}
            {req.sent_at && req.deadline_at && (
              <p className="text-gray-300">Usual 45-day reply period ends: {formatDate(req.deadline_at)}. It can be extended, and the law may not apply.</p>
            )}
            {req.responded_at && <p className="text-gray-300">Responded: {formatDate(req.responded_at)}</p>}
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>
      </div>
    </div>
  )
}
