import { useEffect, useState } from 'react'
import { CreditCard, AlertCircle, CheckCircle } from 'lucide-react'
import { billing as billingApi } from '../api/client'

export default function Billing() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    billingApi.status()
      .then((res) => setStatus(res.data))
      .catch(() => setError('Could not load service status.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-white mb-2">Service Status</h1>
      <p className="text-gray-400 text-sm mb-8">FaceRights is free to use.</p>

      {error && (
        <div className="flex items-center gap-3 bg-red-400/10 border border-red-400/30 rounded-xl p-4 mb-6">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-cyan-400" />
            <span className="text-xl font-bold text-white">Free</span>
          </div>
          <span className="text-2xl font-bold text-white">$0</span>
        </div>

        {status && (
          <div className="space-y-3">
            <UsageRow label="Scans" used={status.scans_used} />
            <UsageRow label="Privacy requests" used={status.requests_used} />
          </div>
        )}

        <div className="flex items-center gap-2 mt-6 pt-5 border-t border-navy-700">
          <CheckCircle className="w-4 h-4 text-green-400" />
          <p className="text-sm text-gray-400">No subscription or payment is required.</p>
        </div>
      </div>
    </div>
  )
}

function UsageRow({ label, used }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className="text-white font-mono">{used}</span>
    </div>
  )
}
