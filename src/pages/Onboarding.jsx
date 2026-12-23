import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { auth as authApi, errorText } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { STATE_OPTIONS } from '../data/companies'
import { SITE } from '../config/site'
import TermsCheckbox from '../components/TermsCheckbox'
import { getDeviceLocation, LOCATION_NOTE } from '../lib/location'

export default function Onboarding() {
  const { login } = useAuth()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', state: '' })
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const complete = form.fullName.trim() && form.email && form.password.length >= 8 && form.state && agreed

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const location = await getDeviceLocation()
      try {
        await authApi.signup({ email: form.email, password: form.password, full_name: form.fullName.trim(), state: form.state, location })
      } catch (signupErr) {
        // The account may exist from an earlier attempt; try signing in with the same password.
        if (signupErr.response?.data?.detail !== 'Email already registered') throw signupErr
      }
      const token = (await authApi.login({ email: form.email, password: form.password })).data.access_token
      localStorage.setItem('fr_token', token)
      await authApi.acceptTerms({ version: SITE.termsVersion, agreed: true, adult: true })
      login(token, (await authApi.me()).data)
    } catch (err) {
      setError(err.isLocation ? err.message : errorText(err, 'Something went wrong. Check your details and try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center px-4 py-12">
      <form onSubmit={submit} className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-gray-400 text-sm">We use these details to write your privacy requests.</p>
          <p className="text-gray-500 text-sm">
            Already have an account? <Link to="/login" className="text-cyan-400 hover:text-cyan-300">Sign in</Link>
          </p>
        </div>
        <div>
          <label className="label-text" htmlFor="ob-name">Full name</label>
          <input id="ob-name" className="input-field" autoComplete="name" value={form.fullName} onChange={set('fullName')} />
        </div>
        <div>
          <label className="label-text" htmlFor="ob-email">Email</label>
          <input id="ob-email" className="input-field" type="email" autoComplete="email" value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="label-text" htmlFor="ob-password">Password (8 characters or more)</label>
          <input id="ob-password" className="input-field" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} />
        </div>
        <div>
          <label className="label-text" htmlFor="ob-state">State where you live</label>
          <select id="ob-state" className="input-field" value={form.state} onChange={set('state')}>
            <option value="">Select your state...</option>
            {STATE_OPTIONS.map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
          </select>
          <p className="text-xs text-gray-500 mt-1">Pick where you really live, and sign up while you are there. It decides which law your request mentions. {LOCATION_NOTE}</p>
        </div>
        <TermsCheckbox checked={agreed} onChange={setAgreed} />
        {error && <p className="text-red-400 text-sm font-mono">{error}</p>}
        <button type="submit" className="btn-cyan w-full justify-center disabled:opacity-40" disabled={!complete || loading}>
          {loading ? 'Creating account...' : <>Create account <ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>
    </div>
  )
}
