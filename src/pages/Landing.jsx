import { useNavigate, Link } from 'react-router-dom'
import { Shield, Eye, ArrowRight, Check } from 'lucide-react'

const FREE_ITEMS = [
  'Unlimited scans across open-web broker sources',
  'Full exposure report and risk scoring',
  'Evidence-backed matches for manual review',
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col items-center px-4 text-center">
      <div className="w-full max-w-3xl flex justify-end pt-6">
        <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
          Sign in
        </Link>
      </div>
      {/* Hero */}
      <div className="flex flex-col items-center justify-center flex-1 pt-20 pb-16">
        <div className="w-20 h-20 rounded-full bg-navy-700 border border-cyan-400/30 flex items-center justify-center mb-8">
          <Shield className="w-10 h-10 text-cyan-400" />
        </div>

        <div className="flex items-center gap-2 border border-gray-700 rounded-full px-4 py-1.5 mb-8">
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-xs font-mono tracking-widest text-gray-400 uppercase">Privacy Intelligence Platform</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-4">
          <span className="text-white">Your face. Your rights.</span>
          <br />
          <span className="text-cyan-400">Your call.</span>
        </h1>

        <p className="text-gray-400 text-lg max-w-lg mt-4 mb-10 leading-relaxed">
          FaceRights helps you identify possible open-web face matches
          and prepare privacy requests to organizations that may hold
          identity or biometric-related data.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate('/onboarding')}
            className="btn-cyan text-base px-8 py-4"
          >
            Scan my exposure free
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Free service */}
      <div className="w-full max-w-3xl pb-20">
        <p className="text-xs font-mono text-gray-600 tracking-widest uppercase mb-10">Free to use</p>
        <div className="card p-7 text-left max-w-md mx-auto">
            <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">FaceRights</p>
            <div className="flex items-baseline gap-1 mb-5">
              <span className="text-3xl font-bold text-white">$0</span>
              <span className="text-gray-500 text-sm">forever</span>
            </div>
            <ul className="space-y-2.5 mb-6">
              {FREE_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-gray-400">
                  <Check className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
            <button
              onClick={() => navigate('/onboarding')}
              className="w-full py-2.5 rounded-lg border border-navy-600 text-gray-400 hover:text-white hover:border-gray-500 transition-colors text-sm font-semibold"
            >
              Get started free
            </button>
        </div>
      </div>

      <p className="pb-8 text-xs font-mono text-gray-700 tracking-wider">
        SECURE CONNECTION · ENCRYPTED SESSION · NO RAW PHOTOS STORED
      </p>
      <Link to="/privacy" className="pb-8 -mt-4 text-xs text-gray-500 hover:text-white underline">
        Privacy policy
      </Link>
    </div>
  )
}
