export default function RiskBadge({ level }) {
  const styles = {
    critical: 'border-red-500 text-red-400',
    high: 'border-amber-500 text-amber-400',
    medium: 'border-blue-500 text-blue-400',
    low: 'border-gray-500 text-gray-400',
    none: 'border-gray-700 text-gray-600',
  }

  const labels = {
    critical: 'CRITICAL RISK',
    high: 'HIGH RISK',
    medium: 'MEDIUM RISK',
    low: 'LOW RISK',
    none: 'NO RISK',
  }

  return (
    <span className={`text-xs font-mono font-bold tracking-wider border px-2 py-0.5 rounded ${styles[level] || styles.medium}`}>
      {labels[level] || level?.toUpperCase()}
    </span>
  )
}
