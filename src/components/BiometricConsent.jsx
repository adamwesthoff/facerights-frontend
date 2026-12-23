import { CheckSquare, Square } from 'lucide-react'
import { PRIVACY } from '../config/privacy'

const normalize = (value) => (value || '').trim().replace(/\s+/g, ' ').toLowerCase()

export function isConsentSigned(consent, fullName) {
  return consent.agreed && normalize(consent.signature) !== '' && normalize(consent.signature) === normalize(fullName)
}

// Keeps a copy on this device only. A server-side record is still needed as proof of consent.
export function rememberConsent(email, consent) {
  localStorage.setItem(
    `fr_consent_${email}`,
    JSON.stringify({ version: PRIVACY.version, signature: consent.signature.trim(), signedAt: new Date().toISOString() })
  )
}

export default function BiometricConsent({ consent, onChange, fullName }) {
  const mismatch = consent.signature && normalize(consent.signature) !== normalize(fullName)

  return (
    <div className="border border-navy-500 rounded-lg p-4 space-y-3 text-left">
      <p className="text-xs font-mono tracking-widest text-gray-400 uppercase">Face data consent</p>
      <ul className="text-xs text-gray-300 leading-relaxed list-disc pl-4 space-y-1">
        <li><span className="text-white font-semibold">What we collect:</span> a face template (face geometry) made from your photo and selfie. This is biometric data.</li>
        <li><span className="text-white font-semibold">Why:</span> to check that the face is yours and to look for possible matches on the web.</li>
        <li><span className="text-white font-semibold">How long:</span> until you ask us to delete it, or {PRIVACY.retentionMonths} months after your last sign-in, whichever comes first.</li>
        <li><span className="text-white font-semibold">Sharing:</span> we do not sell it. It goes only to the service providers listed in our privacy policy, or where the law requires.</li>
        <li>You can say no. Without this consent we cannot scan for your face.</li>
      </ul>
      <a href="/privacy" target="_blank" rel="noreferrer" className="text-xs text-cyan-400 hover:text-cyan-300 underline">
        Read the privacy policy and retention schedule
      </a>

      <button
        type="button"
        role="checkbox"
        aria-checked={consent.agreed}
        onClick={() => onChange({ ...consent, agreed: !consent.agreed })}
        className="flex items-start gap-3 text-left w-full"
      >
        <span className="mt-0.5 flex-shrink-0">
          {consent.agreed ? <CheckSquare className="w-5 h-5 text-cyan-400" /> : <Square className="w-5 h-5 text-gray-500" />}
        </span>
        <span className="text-sm text-gray-300">
          I consent to FaceRights collecting, storing and using my face data as described above.
        </span>
      </button>

      <div>
        <label className="label-text" htmlFor="biometric-signature">Type your full name to sign</label>
        <input
          id="biometric-signature"
          className="input-field font-mono"
          placeholder={fullName || 'Your full name'}
          value={consent.signature}
          onChange={(e) => onChange({ ...consent, signature: e.target.value })}
        />
        {mismatch && <p className="text-amber-400 text-xs mt-1">The signature must match the name on your account: {fullName}</p>}
      </div>
    </div>
  )
}
