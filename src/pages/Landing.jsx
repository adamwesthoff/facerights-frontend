import { useNavigate, Link } from 'react-router-dom'
import { Shield, ArrowRight, Check } from 'lucide-react'

const FREE_ITEMS = [
  'Draft requests to see or delete your data',
  "Mentions your state's privacy law where one may apply",
  'Keep track of what you sent and when a reply is due',
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col items-center px-4 text-center">
      <div className="w-full max-w-3xl flex justify-end pt-6">
        <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">Sign in</Link>
      </div>

      <div className="flex flex-col items-center justify-center flex-1 pt-16 pb-16">
        <div className="w-20 h-20 rounded-full bg-navy-700 border border-cyan-400/30 flex items-center justify-center mb-8">
          <Shield className="w-10 h-10 text-cyan-400" />
        </div>
        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-4">
          <span className="text-white">Your data. Your rights.</span>
          <br />
          <span className="text-cyan-400">Your call.</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-lg mt-4 mb-10 leading-relaxed">
          FaceRights helps you write privacy requests to companies that may hold your personal or biometric data.
          You review each one and send it from your own email.
        </p>
        <button onClick={() => navigate('/onboarding')} className="btn-cyan text-base px-8 py-4">
          Start a request free <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      <div className="card p-7 text-left max-w-md w-full mb-10">
        <p className="text-3xl font-bold text-white mb-4">Free</p>
        <ul className="space-y-2.5">
          {FREE_ITEMS.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-gray-400">
              <Check className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <p className="max-w-lg text-xs text-gray-500 mb-3">
        FaceRights is not a law firm and does not give legal advice. Laws cover only some companies, and no result is guaranteed.
      </p>
      <p className="pb-8 text-xs text-gray-500 flex gap-4">
        <Link to="/terms" className="hover:text-white underline">Terms of use</Link>
        <Link to="/privacy" className="hover:text-white underline">Privacy policy</Link>
      </p>
    </div>
  )
}
