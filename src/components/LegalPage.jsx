import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { SITE } from '../config/site'

export function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <div className="text-sm text-gray-300 leading-relaxed space-y-2">{children}</div>
    </section>
  )
}

export function Contact() {
  return <a className="text-cyan-400 underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
}

export default function LegalPage({ title, effective = SITE.effectiveDate, children }) {
  return (
    <div className="min-h-screen bg-navy-900 px-4 py-12">
      <article className="max-w-2xl mx-auto space-y-8">
        <header className="space-y-2">
          <Link to="/" className="flex items-center gap-2 text-sm text-white font-bold">
            <Shield className="w-4 h-4 text-cyan-400" /> FaceRights
          </Link>
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <p className="text-xs font-mono text-gray-500">Effective {effective}</p>
        </header>
        {children}
      </article>
    </div>
  )
}
