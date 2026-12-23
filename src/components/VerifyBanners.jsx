import { useState } from 'react'
import { auth as authApi, errorText } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { STATE_OPTIONS } from '../data/companies'
import { getDeviceLocation, LOCATION_NOTE } from '../lib/location'

const BOX = 'max-w-3xl mx-auto mb-6 card p-4 border border-amber-500/40 space-y-3'

export function LocationBanner({ title = 'Confirm your state before preparing a request.', className = BOX }) {
  const { user, setUser } = useAuth()
  const [state, setState] = useState(user.state)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const check = async () => {
    setBusy(true)
    setError('')
    try {
      setUser((await authApi.verifyLocation({ state, ...(await getDeviceLocation()) })).data)
    } catch (err) {
      setError(err.isLocation ? err.message : errorText(err, 'That did not work. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <p className="text-sm text-amber-300">{title}</p>
      <div className="flex gap-2 flex-wrap">
        <select aria-label="State where you live" className="input-field !w-auto py-2 text-sm" value={state} onChange={(e) => setState(e.target.value)}>
          {STATE_OPTIONS.map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
        </select>
        <button type="button" className="btn-cyan text-sm px-4 py-2 disabled:opacity-40" disabled={busy} onClick={check}>
          {busy ? 'Checking...' : 'Check my location'}
        </button>
      </div>
      <p className="text-xs text-gray-400">{LOCATION_NOTE}</p>
      {error && <p role="alert" className="text-red-400 text-sm">{error}</p>}
    </div>
  )
}

function EmailBanner() {
  const { user, setUser } = useAuth()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (action) => {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (err) {
      setMessage(errorText(err, 'That did not work. Please try again later.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={BOX}>
      <p className="text-sm text-amber-300">Confirm your email to prepare requests. Look for our link at {user.email}, including in spam.</p>
      <div className="flex gap-2 flex-wrap">
        <button type="button" disabled={busy} className="btn-cyan text-sm px-4 py-2 disabled:opacity-40" onClick={() => run(async () => { await authApi.resendVerification(); setMessage('Sent. Check your inbox.') })}>
          Send the link again
        </button>
        <button type="button" disabled={busy} className="border border-navy-500 text-gray-300 text-sm px-4 py-2 rounded" onClick={() => run(async () => {
          const me = (await authApi.me()).data
          setUser(me)
          if (me.email_verification_required) setMessage('Not confirmed yet.')
        })}>
          I clicked it
        </button>
      </div>
      {message && <p role="status" className="text-sm text-gray-300">{message}</p>}
    </div>
  )
}

export default function VerifyBanners() {
  const { user } = useAuth()
  return (
    <>
      {user.location_required && <LocationBanner />}
      {user.email_verification_required && <EmailBanner />}
    </>
  )
}
