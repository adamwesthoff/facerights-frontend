import { useNavigate } from 'react-router-dom'
import { Shield, Check, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const FREE_FEATURES = [
  'Open-web face scans',
  'See exactly where your face appears online',
  'Full exposure report & risk scoring',
  'Request tracking dashboard',
]

export default function Pricing() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-navy-900 px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <button
            onClick={() => navigate(user ? '/dashboard' : '/')}
            className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors text-sm mx-auto mb-8"
          >
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-white">FaceRights</span>
          </button>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Free privacy tools
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Scan for open-web matches and send standard privacy requests at no cost.
          </p>
        </div>

        {/* Plans */}
        <div className="max-w-md mx-auto">
          {/* Free */}
          <div className="card p-8 flex flex-col">
            <div className="mb-6">
              <p className="text-sm font-mono text-gray-400 uppercase tracking-widest mb-2">Free</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">$0</span>
                <span className="text-gray-500">forever</span>
              </div>
              <p className="text-gray-500 text-sm mt-1">Get started, no card required</p>
            </div>
            <ul className="space-y-3 flex-1 mb-8">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-gray-400">
                  <Check className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => navigate(user ? '/dashboard' : '/onboarding')}
              className="w-full py-3 rounded-lg border border-navy-600 text-gray-300 hover:border-gray-500 hover:text-white transition-colors font-semibold text-sm"
            >
              {user ? 'Your current plan' : 'Get started free'}
            </button>
          </div>
        </div>

        {/* Trust line */}
        <p className="text-center text-xs font-mono text-gray-600 mt-12 tracking-wider">
          CANCEL ANYTIME · SECURE CHECKOUT · POWERED BY STRIPE
        </p>
      </div>
    </div>
  )
}
