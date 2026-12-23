import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { PRIVACY, MISSING } from '../config/privacy'

function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <div className="text-sm text-gray-300 leading-relaxed space-y-2">{children}</div>
    </section>
  )
}

export default function Privacy() {
  const contact = PRIVACY.contactEmail || MISSING

  return (
    <div className="min-h-screen bg-navy-900 px-4 py-12">
      <article className="max-w-2xl mx-auto space-y-8">
        <header className="space-y-2">
          <Link to="/" className="flex items-center gap-2 text-sm text-white font-bold">
            <Shield className="w-4 h-4 text-cyan-400" /> FaceRights
          </Link>
          <h1 className="text-3xl font-bold text-white">Privacy policy</h1>
          <p className="text-xs font-mono text-gray-500">Version {PRIVACY.version}</p>
        </header>

        <Section title="What we collect">
          <p>Your name, email address, password, and the state you select.</p>
          <p>Your IP address, used to estimate your state and warn you if it differs from the one you picked.</p>
          <p>The photo and selfie you upload, and the face template (face geometry) made from them. The face template is biometric data. We keep an encrypted template and do not store your raw photo.</p>
          <p>Scan results and the privacy requests you send.</p>
        </Section>

        <Section title="Why we use it">
          <p>To run your account, check that the face you upload is yours, look for possible matches on the web, and send the requests you choose.</p>
          <p>We collect face data only after you sign a separate consent.</p>
        </Section>

        <Section title="Face data: retention and destruction schedule">
          <p>We permanently delete your face template at the earliest of these:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>when you ask us to delete it or close your account;</li>
            <li>when we no longer need it to verify you or scan for you;</li>
            <li>{PRIVACY.retentionMonths} months after your last sign-in.</li>
          </ul>
          <p>We review at least once a year whether we still need the face data we hold. Deletion covers our systems and we instruct our service providers to delete their copies. A valid warrant or subpoena can require us to keep data longer.</p>
        </Section>

        <Section title="Sharing">
          <p>We do not sell, lease, trade or otherwise profit from face data.</p>
          <p>Service providers that receive photos or face data: {PRIVACY.processors.length ? PRIVACY.processors.join(', ') : MISSING}.</p>
          <p>When you send a privacy request, the organization you pick receives the details in that request. We may disclose data where the law requires it.</p>
        </Section>

        <Section title="Security">
          <p>We protect face data at least as carefully as other sensitive personal information. If a security incident affects your face data, we will notify you as the law requires.</p>
        </Section>

        <Section title="Requests saved on your device">
          <p>State rights requests you draft on the State Rights page are saved in your browser only. We do not receive them. You send them from your own email.</p>
        </Section>

        <Section title="Your choices">
          <p>You can decline the face data consent, or withdraw it and ask for deletion at any time. To access or delete your data, contact: <span className="text-cyan-400">{contact}</span></p>
        </Section>
      </article>
    </div>
  )
}
