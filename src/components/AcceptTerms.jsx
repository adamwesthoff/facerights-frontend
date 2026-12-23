import { useState } from 'react'
import { auth as authApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { SITE } from '../config/site'
import TermsCheckbox from './TermsCheckbox'

export default function AcceptTerms() {
  const { setUser } = useAuth()
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const accept = async () => {
    setBusy(true)
    setError('')
    try {
      await authApi.acceptTerms({ version: SITE.termsVersion, agreed: true, adult: true })
      setUser((await authApi.me()).data)
    } catch {
      setError('That did not save. Please reload the page and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto mb-6 card p-4 border border-amber-500/40 space-y-3">
      <p className="text-sm text-amber-300">Please accept the current terms and privacy policy before preparing a request.</p>
      <TermsCheckbox checked={agreed} onChange={setAgreed} />
      <button type="button" className="btn-cyan text-sm px-4 py-2 disabled:opacity-40" disabled={!agreed || busy} onClick={accept}>
        {busy ? 'Saving...' : 'Agree and continue'}
      </button>
      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  )
}
