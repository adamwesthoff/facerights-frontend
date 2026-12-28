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
  const [confirming, setConfirming] = useState('')
  const [reply, setReply] = useState(null)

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
  const isRemoval = req.kind === 'removal'
  const isPrivacy = !isRemoval && req.kind !== 'colorado' && req.kind !== 'california'
  const links = req.source_links ? JSON.parse(req.source_links) : []
  const awaiting = req.status === 'sent' || req.status === 'overdue'
  const followUps = req.follow_ups ? JSON.parse(req.follow_ups) : []
  const today = new Date().toLocaleDateString('en-CA')
  const asksDeletion = req.email_body.includes('delete my')
  const subject = isRemoval ? req.subject : `Privacy request (${req.reference_number})`

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      setReq((await action()).data)
      setCopied(false)
      setConfirming('')
      setReply(null)
    } catch (err) {
      setError(errorText(err, 'That did not save. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const removeTracked = async () => {
    try {
      await legalApi.remove(req.id)
      navigate('/requests')
    } catch (err) {
      setError(errorText(err, 'That was not removed. Please try again.'))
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
        <StatusBadge status={req.status} kind={req.kind} />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 card p-6 space-y-4">
          <p className="border border-amber-500/30 bg-amber-500/5 rounded-lg p-3 text-xs text-amber-200 leading-relaxed">
            {isDraft ? 'This has not been sent. Read it, make sure it is true, and send it from your own email. ' : ''}
            This is not legal advice. {isRemoval ? 'The website may refuse, and any law mentioned may not cover it.' : 'The law mentioned may not cover this company, and laws change.'}
          </p>
          {req.subject && <p className="text-sm text-white font-semibold">{req.subject}</p>}
          <pre className="text-xs font-mono text-gray-300 leading-relaxed whitespace-pre-wrap break-words">{req.email_body}</pre>
        </div>

        <div className="space-y-4">
          {isDraft && (
            <div className="card p-5 space-y-3">
              {isPrivacy && (
                <label className="flex items-start gap-3 text-sm text-gray-300 cursor-pointer">
                  <input type="checkbox" className="mt-1 accent-cyan-400" checked={asksDeletion} disabled={busy} onChange={(e) => run(() => legalApi.prepare(req.company_name, e.target.checked, req.id))} />
                  <span>Also ask them to delete my data</span>
                </label>
              )}
              {isRemoval && (
                <p className="text-xs text-gray-400">Find the email or form on their Contact or Privacy page, then copy this in or add their address to the email.</p>
              )}
              <button onClick={copy} className="btn-cyan w-full justify-center text-sm">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
              </button>
              {(req.dpo_email || isRemoval) && (
                <a href={`mailto:${encodeURIComponent(req.dpo_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(req.email_body)}`} className="btn-cyan w-full justify-center text-sm">
                  <Mail className="w-4 h-4" /> Open in email
                </a>
              )}
              {confirming === 'sent' ? (
                <div className="border border-amber-500/40 rounded p-3 space-y-2">
                  <p className="text-sm text-amber-200">Did you send this from your own email? This only records it. FaceRights sends nothing.</p>
                  <div className="flex gap-2">
                    <button onClick={() => run(() => legalApi.markSent(req.id))} disabled={busy} className="btn-cyan text-sm px-3 py-2 whitespace-nowrap disabled:opacity-40">Yes, I sent it</button>
                    <button onClick={() => setConfirming('')} disabled={busy} className="border border-navy-500 text-gray-300 text-sm px-3 py-2 rounded">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setConfirming('sent')} disabled={busy} className="w-full border border-navy-500 text-gray-300 text-sm px-4 py-2 rounded hover:border-gray-500 disabled:opacity-40">
                  I sent it
                </button>
              )}
              {isRemoval && (
                <button onClick={removeTracked} disabled={busy} className="text-gray-400 underline text-xs">Delete this draft</button>
              )}
            </div>
          )}

          {!isDraft && (
            <div className="card p-5 space-y-3 text-sm">
              {req.status === 'completed' ? (
                <>
                  <p className="text-white font-semibold">Their reply</p>
                  <p className="text-gray-300">Received {formatDate(req.responded_at)}</p>
                  {req.response_notes && <p className="text-gray-400 whitespace-pre-wrap break-words">{req.response_notes}</p>}
                  <button onClick={() => run(() => legalApi.removeReply(req.id))} disabled={busy} className="text-gray-400 underline text-xs">Remove this reply</button>
                </>
              ) : reply ? (
                <>
                  <label className="label-text" htmlFor="reply-date">Date they replied</label>
                  <input id="reply-date" type="date" max={today} className="input-field py-2" value={reply.date} onChange={(e) => setReply({ ...reply, date: e.target.value })} />
                  <label className="label-text" htmlFor="reply-notes">What they said (optional)</label>
                  <textarea id="reply-notes" rows={3} maxLength={2000} className="input-field py-2" value={reply.notes} onChange={(e) => setReply({ ...reply, notes: e.target.value })} />
                  <div className="flex gap-2">
                    <button onClick={() => run(() => legalApi.logReply(req.id, { received_on: reply.date || null, notes: reply.notes }))} disabled={busy} className="btn-cyan text-sm px-3 py-2 whitespace-nowrap disabled:opacity-40">Save reply</button>
                    <button onClick={() => setReply(null)} disabled={busy} className="border border-navy-500 text-gray-300 text-sm px-3 py-2 rounded">Cancel</button>
                  </div>
                </>
              ) : (
                <button onClick={() => setReply({ date: today, notes: '' })} className="btn-cyan w-full justify-center text-sm">Log their reply</button>
              )}
              {(isPrivacy || isRemoval) && awaiting && (
                <button onClick={() => run(() => legalApi.undoSent(req.id))} disabled={busy} className="text-gray-400 underline text-xs">I did not send it (undo)</button>
              )}
              {!isPrivacy && (confirming === 'remove' ? (
                <div className="flex gap-2">
                  <button onClick={removeTracked} className="bg-red-500 text-white text-xs font-bold px-3 py-2 rounded">Yes, remove it</button>
                  <button onClick={() => setConfirming('')} className="border border-navy-500 text-gray-300 text-xs px-3 py-2 rounded">Cancel</button>
                </div>
              ) : (
                <button onClick={() => setConfirming('remove')} className="text-gray-400 underline text-xs">Remove from my list</button>
              ))}
            </div>
          )}

          <div className="card p-5 space-y-2 text-xs font-mono">
            {req.dpo_email && <p className="text-gray-400 break-all">Email: <span className="text-cyan-400">{req.dpo_email}</span></p>}
            {isRemoval && (
              <>
                <a href={`https://${req.company_name}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-cyan-400 underline">
                  Open the website <ExternalLink className="w-3 h-3" />
                </a>
                <p className="text-gray-300 pt-1">Pages you pasted:</p>
                {links.map((link) => (
                  <a key={link} href={link} target="_blank" rel="noopener noreferrer" className="block text-cyan-400 underline break-all">{link}</a>
                ))}
              </>
            )}
            {company && (
              <a href={company.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-cyan-400 underline">
                Their privacy page or form <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {!isRemoval && <p className="text-gray-500">Check the address there before sending.</p>}
            {req.sent_at && <p className="text-gray-300">Sent: {formatDate(req.sent_at)}</p>}
            {followUps.map((f) => <p key={f.label} className="text-gray-300">{f.label}: {formatDate(f.date)}</p>)}
            {isPrivacy && req.sent_at && req.deadline_at && (
              <p className="text-gray-300">Usual 45-day reply period ends: {formatDate(req.deadline_at)}. It can be extended, and the law may not apply.</p>
            )}
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>
      </div>
    </div>
  )
}
