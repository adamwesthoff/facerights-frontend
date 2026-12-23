import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Mail, Check } from 'lucide-react'
import { legal as legalApi, errorText } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { COMPANIES } from '../data/companies'
import { CA_ADMT_START, DECISION_TYPES, coloradoLetter, californiaLetter, followUpDates } from '../data/stateRights'

const TABS = [
  { key: 'colorado', state: 'CO', title: 'Colorado face data', blurb: 'Ask a company where it got your biometric data, why it has it, and who received it.' },
  { key: 'california', state: 'CA', title: 'California: why was I rejected?', blurb: 'Ask how an automated tool was used on you, or opt out of it, for jobs, housing, loans, school or healthcare.' },
]

const STATE_LABEL = { CA: 'California', CO: 'Colorado' }

function loadSaved(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

function Toggle({ checked, onChange, children }) {
  return (
    <label className="flex items-start gap-3 text-sm text-gray-300 cursor-pointer">
      <input type="checkbox" className="mt-1 accent-cyan-400" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

export default function StateRights() {
  const { user } = useAuth()
  const storageKey = `fr_rights_${user.id}`
  const [tab, setTab] = useState(user.state === 'CA' ? 'california' : 'colorado')
  const [form, setForm] = useState({ company: '', companyEmail: '', details: '', decisionType: 'employment', decisionDate: '', wantAccess: true, wantOptOut: false })
  const [resident, setResident] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [savedId, setSavedId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const active = TABS.find((t) => t.key === tab)
  const isCalifornia = tab === 'california'
  const notStarted = isCalifornia && new Date() < CA_ADMT_START
  const fields = { ...form, fullName: user.full_name, email: user.email }
  const letter = isCalifornia ? californiaLetter(fields) : coloradoLetter(fields)
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.companyEmail)
  const complete = form.company.trim() && resident && (!isCalifornia || form.wantAccess || form.wantOptOut)
  const update = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }))
    setCopied(false)
    setConfirming(false)
    setSavedId('')
  }

  const blocker = user.state !== active.state
    ? `These letters are only for ${STATE_LABEL[active.state]} residents, and your account is set to a different state.`
    : user.location_required ? 'Confirm your location at the top of the page to use these letters.'
    : user.email_verification_required ? 'Confirm your email to use these letters.'
    : !user.terms_current ? 'Accept the terms at the top of the page to use these letters.'
    : ''

  // Letters tracked in this browser by the earlier version move to My Requests once.
  useEffect(() => {
    const move = async () => {
      let left = loadSaved(storageKey)
      for (const item of [...left]) {
        await legalApi.track({
          kind: item.type, company_name: item.company, subject: item.letter.subject, body: item.letter.body,
          follow_ups: item.dates, sent_at: item.sentAt,
        })
        left = left.filter((other) => other.id !== item.id)
        localStorage.setItem(storageKey, JSON.stringify(left))
      }
      localStorage.removeItem(storageKey)
    }
    if (localStorage.getItem(storageKey)) move().catch(() => {})
  }, [storageKey])

  const switchTab = (key) => {
    setTab(key)
    setResident(false)
    setCopied(false)
    setConfirming(false)
    setSavedId('')
    setError('')
  }

  const pickCompany = (name) => {
    const match = COMPANIES.find((c) => c.name === name)
    update(match ? { company: name, companyEmail: match.email } : { company: name })
  }

  const copyLetter = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${letter.subject}\n\n${letter.body}`)
      setCopied(true)
    } catch {
      alert('Copy failed. Select the letter text and copy it manually.')
    }
  }

  const openEmail = () => {
    window.location.href = `mailto:${encodeURIComponent(form.companyEmail)}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`
  }

  const markSent = async () => {
    setBusy(true)
    setError('')
    try {
      const sentAt = new Date()
      const res = await legalApi.track({
        kind: tab, company_name: form.company.trim(), company_email: emailOk ? form.companyEmail : '',
        subject: letter.subject, body: letter.body, follow_ups: followUpDates(tab, form, sentAt),
      })
      setSavedId(res.data.id)
      setConfirming(false)
    } catch (err) {
      setError(errorText(err, 'That did not save. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">State Rights</h1>
        <p className="text-gray-400 text-sm mt-1">Requests that rely on a specific law. You send them from your own email. This is not legal advice.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => switchTab(t.key)}
            className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${
              tab === t.key ? 'bg-cyan-400 text-navy-900 border-cyan-400' : 'border-navy-500 text-gray-400 hover:text-white'
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>

      <div className="card p-4 text-sm text-gray-300 space-y-2">
        <p>{active.blurb}</p>
        <p className="text-gray-500 text-xs">
          {isCalifornia
            ? 'Covers for-profit businesses subject to the CCPA (mostly larger ones). There are exceptions, including for some hiring and school admission tools. A company may offer a human appeal instead of an opt-out. Decisions made before 2027 may not be covered.'
            : 'Only larger companies must answer: those handling data on 100,000 or more people a year, or 25,000 or more if they make money from selling data, plus commonly branded affiliates. Not for data collected about you as an employee.'}
        </p>
        {notStarted && (
          <p className="text-amber-400 text-xs font-mono">These rights start January 1, 2027. You can draft your letter now and send it then.</p>
        )}
      </div>

      {blocker ? <p className="card p-4 text-sm text-amber-300">{blocker}</p> : (
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5 space-y-4">
          <div>
            <label className="label-text" htmlFor="sr-company">Company</label>
            <input id="sr-company" className="input-field" list="sr-companies" placeholder="Type or pick a company" value={form.company} onChange={(e) => pickCompany(e.target.value)} />
            <datalist id="sr-companies">
              {COMPANIES.map((c) => <option key={c.name} value={c.name} />)}
            </datalist>
          </div>
          <div>
            <label className="label-text" htmlFor="sr-email">Company privacy email</label>
            <input id="sr-email" className="input-field" type="email" placeholder="privacy@company.com" value={form.companyEmail} onChange={(e) => update({ companyEmail: e.target.value })} />
            <p className="text-xs text-gray-500 mt-1">Check this address on the company's privacy page before sending.</p>
          </div>

          {isCalifornia && (
            <>
              <div>
                <label className="label-text" htmlFor="sr-type">What was the decision about?</label>
                <select id="sr-type" className="input-field" value={form.decisionType} onChange={(e) => update({ decisionType: e.target.value })}>
                  {DECISION_TYPES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label-text" htmlFor="sr-date">Decision date (optional)</label>
                <input id="sr-date" className="input-field" type="date" value={form.decisionDate} onChange={(e) => update({ decisionDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Toggle checked={form.wantAccess} onChange={(v) => update({ wantAccess: v })}>Explain how the automated tool was used on me</Toggle>
                <Toggle checked={form.wantOptOut} onChange={(v) => update({ wantOptOut: v })}>Opt out, or give me a human appeal</Toggle>
              </div>
            </>
          )}

          <div>
            <label className="label-text" htmlFor="sr-details">Details to find your records (optional)</label>
            <input id="sr-details" className="input-field" placeholder="Application number, account email, store location" value={form.details} onChange={(e) => update({ details: e.target.value })} />
          </div>

          <Toggle checked={resident} onChange={setResident}>
            I live in {active.state === 'CA' ? 'California' : 'Colorado'} and this request is about me.
          </Toggle>
        </div>

        <div className="card p-5 flex flex-col gap-4">
          <div>
            <p className="label-text">Your letter</p>
            <p className="text-sm text-white font-semibold">{letter.subject}</p>
          </div>
          <pre className="text-xs font-mono text-gray-300 leading-relaxed whitespace-pre-wrap break-words flex-1 max-h-96 overflow-y-auto">{letter.body}</pre>
          <div className="flex gap-2 flex-wrap">
            <button onClick={copyLetter} disabled={!complete} className="btn-cyan text-sm px-4 py-2 disabled:opacity-40">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
            </button>
            <button onClick={openEmail} disabled={!complete || !emailOk || notStarted} className="btn-cyan text-sm px-4 py-2 disabled:opacity-40">
              <Mail className="w-4 h-4" /> Open in email
            </button>
            {!confirming && !savedId && (
              <button onClick={() => setConfirming(true)} disabled={!complete || notStarted} className="border border-navy-500 text-gray-300 text-sm px-4 py-2 rounded hover:border-gray-500 disabled:opacity-40">
                I sent it, track it
              </button>
            )}
          </div>
          {confirming && (
            <div className="border border-amber-500/40 rounded p-3 space-y-2">
              <p className="text-sm text-amber-200">Did you send this from your own email? This only records it. FaceRights sends nothing.</p>
              <div className="flex gap-2">
                <button onClick={markSent} disabled={busy || !complete} className="btn-cyan text-sm px-3 py-2 whitespace-nowrap disabled:opacity-40">Yes, I sent it</button>
                <button onClick={() => setConfirming(false)} disabled={busy} className="border border-navy-500 text-gray-300 text-sm px-3 py-2 rounded">Cancel</button>
              </div>
            </div>
          )}
          {savedId && <p className="text-sm text-cyan-400">Saved. <Link to={`/requests/${savedId}`} className="underline">View it or remove it</Link>.</p>}
          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>
      </div>
      )}

      <p className="text-gray-500 text-sm">
        Letters you mark as sent are saved in <Link to="/requests" className="text-cyan-400 underline">My Requests</Link> with your other requests.
      </p>
    </div>
  )
}
