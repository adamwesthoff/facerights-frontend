import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, X } from 'lucide-react'
import { auth as authApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import BiometricConsent, { isConsentSigned } from '../components/BiometricConsent'
import { PRIVACY } from '../config/privacy'

export default function VerifySelfie() {
  const navigate = useNavigate()
  const { user, setUser } = useAuth()
  const [reference, setReference] = useState(null)
  // True after face data was deleted, or if the first upload never finished.
  const needsReference = user.has_face_data === false
  const [consent, setConsent] = useState({ agreed: false, signature: '' })
  const fileRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleFile = (event) => {
    const selected = event.target.files[0]
    if (!selected) return
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  const handleVerify = async () => {
    if (!file) {
      setError('Please upload a clear, front-facing selfie.')
      return
    }
    if (!isConsentSigned(consent, user.full_name)) {
      setError('Please consent to face data collection and sign with your full name.')
      return
    }
    if (needsReference && !reference) {
      setError('Please choose a reference photo of yourself.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await authApi.consent({ version: PRIVACY.version, signature: consent.signature, agreed: consent.agreed })
      if (needsReference) await authApi.uploadPhoto(reference)
      const res = await authApi.verifySelfie(file)
      if (!res.data.is_match) {
        setError('The selfie did not match the reference photo. Please try again.')
        return
      }
      setUser((await authApi.me()).data)
      navigate('/discover')
    } catch (err) {
      setError(err.response?.data?.detail || 'Live selfie verification failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto card p-6 space-y-5">
      <h1 className="text-2xl font-bold text-white">Verify your identity</h1>
      <p className="text-sm text-gray-400">
        Upload a current, clear, front-facing selfie. It must match the reference photo stored for your account.
      </p>

      {needsReference && (
        <div>
          <label className="label-text" htmlFor="reference-photo">Reference photo</label>
          <input id="reference-photo" type="file" accept="image/jpeg,image/png" className="text-sm text-gray-400" onChange={(e) => setReference(e.target.files[0] || null)} />
        </div>
      )}

      {!preview ? (
        <button
          type="button"
          onClick={() => fileRef.current.click()}
          className="w-full border-2 border-dashed border-navy-500 rounded-lg p-10 flex flex-col items-center gap-3 hover:border-cyan-400/50"
        >
          <Camera className="w-8 h-8 text-gray-500" />
          <span className="text-white font-medium">Capture or upload selfie</span>
        </button>
      ) : (
        <div className="flex items-center gap-4 bg-navy-700 border border-navy-500 rounded-lg p-4">
          <img src={preview} alt="Live selfie preview" className="w-16 h-16 rounded-full object-cover" />
          <div className="flex-1">
            <p className="text-white font-medium">Selfie selected</p>
            <p className="text-cyan-400 text-sm">Ready to verify</p>
          </div>
          <button type="button" onClick={() => { setFile(null); setPreview('') }}>
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="user"
        className="hidden"
        onChange={handleFile}
      />

      <BiometricConsent consent={consent} onChange={setConsent} fullName={user.full_name} />

      {error && <p className="text-red-400 text-sm font-mono">{error}</p>}

      <button
        type="button"
        onClick={handleVerify}
        disabled={!file || loading || !isConsentSigned(consent, user.full_name)}
        className="btn-cyan w-full justify-center"
      >
        {loading ? 'Verifying...' : 'Verify selfie'}
      </button>
    </div>
  )
}
