import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { auth as authApi, errorText } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { SITE } from '../config/site'
import { LocationBanner } from '../components/VerifyBanners'

function ConfirmButton({ label, confirmLabel, onConfirm, busy }) {
  const [armed, setArmed] = useState(false)

  if (!armed) {
    return (
      <button type="button" onClick={() => setArmed(true)} className="border border-red-400/40 text-red-400 text-sm font-bold px-4 py-2 rounded hover:bg-red-400/10">
        {label}
      </button>
    )
  }

  return (
    <div className="flex gap-2 flex-wrap">
      <button type="button" disabled={busy} onClick={onConfirm} className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded disabled:opacity-40">
        {busy ? 'Deleting...' : confirmLabel}
      </button>
      <button type="button" disabled={busy} onClick={() => setArmed(false)} className="border border-navy-500 text-gray-300 text-sm px-4 py-2 rounded">
        Cancel
      </button>
    </div>
  )
}

export default function MyData() {
  const { user, setUser, logout } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const run = async (action, fallback) => {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (err) {
      setMessage(errorText(err, fallback))
    } finally {
      setBusy(false)
    }
  }

  const refresh = async () => setUser((await authApi.me()).data)

  const deleteFaceData = () => run(async () => {
    await authApi.deleteFaceData()
    await refresh()
    setMessage('Your face data and scan results were deleted.')
  }, 'Nothing was deleted. Please try again.')

  const deleteAccount = () => run(async () => {
    await authApi.deleteAccount()
    logout()
    navigate('/')
  }, 'Your account was not deleted. Please try again.')

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Data</h1>
        <p className="text-gray-400 text-sm mt-1">
          Manage your account and data. See the <Link to="/privacy" className="text-cyan-400 underline">privacy policy</Link>.
        </p>
      </div>

      {user.has_face_data && (
      <div className="card p-5 space-y-3">
        <h2 className="text-white font-semibold">Face data</h2>
        <p className="text-sm text-gray-400">
          Face scanning is off. We still hold an encrypted face template from when you used it. We do not use it, and we delete it
          {' '}{SITE.retentionMonths} months after your last sign-in at the latest.
        </p>
        <ConfirmButton label="Delete my face data" confirmLabel="Yes, delete face data and scan results" onConfirm={deleteFaceData} busy={busy} />
      </div>
      )}

      {!user.location_required && (
        <LocationBanner key={user.state} title="Moved? Confirm your new state while you are there." className="card p-5 space-y-3" />
      )}

      <div className="card p-5 space-y-3">
        <h2 className="text-white font-semibold">Account</h2>
        <p className="text-sm text-gray-400">
          Deletes your account and everything saved with it. Requests already sent to companies cannot be recalled.
        </p>
        <ConfirmButton label="Delete my account" confirmLabel="Yes, permanently delete my account" onConfirm={deleteAccount} busy={busy} />
      </div>

      {message && <p role="status" className="text-sm text-cyan-400 font-mono">{message}</p>}
    </div>
  )
}
