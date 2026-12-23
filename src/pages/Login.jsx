import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { auth as authApi } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.login({ email: form.email, password: form.password })
      const token = res.data.access_token
      localStorage.setItem('fr_token', token)
      const meRes = await authApi.me()
      login(token, meRes.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <div className="w-12 h-12 rounded-full bg-navy-700 border border-cyan-400/30 flex items-center justify-center">
            <Shield className="w-6 h-6 text-cyan-400" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-white text-center mb-2">Sign in to FaceRights</h1>
        <p className="text-gray-400 text-sm text-center mb-8">Protect your facial data rights</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Email</label>
            <input
              className="input-field font-mono"
              type="email"
              placeholder="you@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-text">Password</label>
            <input
              className="input-field font-mono"
              type="password"
              placeholder="Your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {error && <p className="text-red-400 text-sm font-mono">{error}</p>}

          <button
            type="submit"
            className="btn-cyan w-full justify-center"
            disabled={loading || !form.email || !form.password}
          >
            {loading ? <span className="font-mono text-sm animate-pulse-glow">Signing in...</span> : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Don't have an account?{' '}
          <Link to="/onboarding" className="text-cyan-400 hover:text-cyan-300 transition-colors">
            Get started free
          </Link>
        </p>
      </div>
    </div>
  )
}
