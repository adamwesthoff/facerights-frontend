import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Camera, X, ArrowRight, CheckSquare, Square, AlertTriangle } from 'lucide-react'
import { auth as authApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { STATE_OPTIONS, JURISDICTIONS } from '../data/companies'
import { PRIVACY } from '../config/privacy'
import BiometricConsent, { isConsentSigned } from '../components/BiometricConsent'

export default function Onboarding() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const fileRef = useRef(null)

  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ fullName: '', email: '', password: '', state: '' })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const selfieRef = useRef(null)
  const [selfie, setSelfie] = useState(null)
  const [selfiePreview, setSelfiePreview] = useState(null)
  const [agreed, setAgreed] = useState(false)
  const [consent, setConsent] = useState({ agreed: false, signature: '' })
  const [residencyCertified, setResidencyCertified] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [detectedState, setDetectedState] = useState(null)
  const [locationChecked, setLocationChecked] = useState(false)

  const jurisdiction = form.state && JURISDICTIONS[form.state]

  // Run geolocation check once when user reaches step 2
  useEffect(() => {
    if (step === 2 && !locationChecked) {
      setLocationChecked(true)
      authApi.detectLocation()
        .then((res) => {
          if (res.data.detected && res.data.country === 'US') {
            setDetectedState(res.data.state)
          }
        })
        .catch(() => {})
    }
  }, [step, locationChecked])

  const locationMismatch =
    detectedState &&
    form.state &&
    form.state !== 'OTHER' &&
    detectedState !== form.state

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleSelfieSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setSelfie(file)
    setSelfiePreview(URL.createObjectURL(file))
  }

  const handleVerifySelfie = async () => {
    if (!selfie) {
      setError('Please upload or capture a live selfie.')
      return
    }

    setError('')
    setLoading(true)
    try {
      const res = await authApi.verifySelfie(selfie)
      if (!res.data.is_match) {
        setError('The live selfie did not match the reference photo. Please try again with a clear, front-facing photo.')
        return
      }
      navigate('/scan')
    } catch (err) {
      setError(err.response?.data?.detail || 'Live selfie verification failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!agreed) { setError('You must authorize FaceRights to proceed.'); return }
    if (!photo) { setError('Please upload a photo.'); return }
    if (!isConsentSigned(consent, form.fullName)) { setError('Please consent to face data collection and sign with your full name.'); return }
    if (locationMismatch && !residencyCertified) {
      setError('You must certify your state of residence before proceeding.')
      return
    }

    setError('')
    setLoading(true)

    try {
      // If account already exists (e.g. prior failed photo upload), skip signup and log in
      try {
        await authApi.signup({
          email: form.email,
          password: form.password,
          full_name: form.fullName,
          state: form.state === 'OTHER' ? 'OTHER' : form.state,
        })
      } catch (signupErr) {
        if (signupErr.response?.data?.detail !== 'Email already registered') {
          throw signupErr
        }
      }

      const loginRes = await authApi.login({ email: form.email, password: form.password })
      const token = loginRes.data.access_token
      localStorage.setItem('fr_token', token)

      await authApi.consent({ version: PRIVACY.version, signature: consent.signature, agreed: consent.agreed })
      await authApi.uploadPhoto(photo)

      login(token, await authApi.me().then((res) => res.data))
      setStep(3)
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Step dots */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                s === step ? 'w-8 bg-cyan-400' : s < step ? 'w-4 bg-cyan-400/50' : 'w-4 bg-navy-500'
              }`}
            />
          ))}
        </div>

        <p className="text-center text-gray-400 mb-4 text-sm">
          We need your details and a photo to scan for unauthorized use of your face across the web.
        </p>
        <p className="text-center text-gray-500 text-sm mb-8">
          Already have an account?{' '}
          <Link to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors">
            Sign in
          </Link>
        </p>

        {/* Step 1: Personal info */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="label-text">Full Name</label>
              <input
                className="input-field font-mono"
                placeholder="Your full name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Email Address</label>
              <input
                className="input-field font-mono"
                type="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Create Password</label>
              <input
                className="input-field font-mono"
                type="password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <button
              className="btn-cyan w-full justify-center mt-2"
              disabled={!form.fullName || !form.email || !form.password}
              onClick={() => setStep(2)}
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Location + Photo */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="label-text">
                Your Location <span className="text-gray-500 normal-case tracking-normal">— determines which law applies</span>
              </label>
              <select
                className="input-field font-mono appearance-none cursor-pointer"
                value={form.state}
                onChange={(e) => {
                  setForm({ ...form, state: e.target.value })
                  setResidencyCertified(false)
                }}
              >
                <option value="">Select your location...</option>
                {STATE_OPTIONS.map((group) => (
                  <optgroup key={group.group} label={group.group}>
                    {group.states.map((s) => (
                      <option key={s.code} value={s.code}>{s.label}</option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {jurisdiction && (
                <p className="mt-2 text-sm font-mono text-cyan-400">
                  + Jurisdiction context: <span className="font-bold">{jurisdiction.label}</span> · No statutory deadline asserted
                </p>
              )}

              {/* Geolocation mismatch warning */}
              {locationMismatch && (
                <div className="mt-3 p-4 border border-amber-500/40 rounded-lg bg-amber-500/5">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-3">
                      <p className="text-amber-400 text-sm font-mono font-bold">Location mismatch detected</p>
                      <p className="text-gray-300 text-xs leading-relaxed">
                        Your IP address indicates you may be located in <span className="text-white font-bold">{detectedState}</span>, but you selected <span className="text-white font-bold">{form.state}</span>. Legal requests filed under a jurisdiction where you do not reside may be invalid.
                      </p>
                      <button
                        className="flex items-start gap-2 text-left w-full"
                        onClick={() => setResidencyCertified(!residencyCertified)}
                      >
                        <div className="mt-0.5 flex-shrink-0">
                          {residencyCertified
                            ? <CheckSquare className="w-4 h-4 text-amber-400" />
                            : <Square className="w-4 h-4 text-gray-500" />}
                        </div>
                        <p className="text-xs text-gray-300">
                          I certify under penalty of applicable law that I am a current resident of {form.state} and that I am entitled to invoke the rights of that jurisdiction. I understand that making a false certification may subject me to civil or criminal liability.
                        </p>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold text-white">Verify it is you</h2>
                    <p className="text-gray-400 text-sm mt-2">
                      Upload a current, clear, front-facing selfie. It is compared only to the reference photo you just provided.
                    </p>
                  </div>

                  {!selfiePreview ? (
                    <button
                      type="button"
                      onClick={() => selfieRef.current.click()}
                      className="w-full border-2 border-dashed border-navy-500 rounded-lg p-10 flex flex-col items-center gap-3 hover:border-cyan-400/50 transition-colors"
                    >
                      <Camera className="w-8 h-8 text-gray-500" />
                      <span className="text-white font-medium">Capture or upload a selfie</span>
                      <span className="text-gray-500 text-sm">Use good lighting and show only one face</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-4 bg-navy-700 border border-navy-500 rounded-lg p-4">
                      <img src={selfiePreview} alt="Live selfie preview" className="w-16 h-16 rounded-full object-cover" />
                      <div className="flex-1">
                        <p className="text-white font-medium">Selfie selected</p>
                        <p className="text-cyan-400 text-sm font-mono">Ready for identity verification</p>
                      </div>
                      <button type="button" onClick={() => { setSelfie(null); setSelfiePreview(null) }}>
                        <X className="w-4 h-4 text-gray-400 hover:text-white" />
                      </button>
                    </div>
                  )}
                  <input
                    ref={selfieRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="user"
                    className="hidden"
                    onChange={handleSelfieSelect}
                  />

                  {error && <p className="text-red-400 text-sm font-mono">{error}</p>}

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="flex-1 border border-navy-500 text-gray-400 py-3 rounded hover:border-gray-500 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      className="flex-1 btn-cyan justify-center"
                      disabled={!selfie || loading}
                      onClick={handleVerifySelfie}
                    >
                      {loading ? 'Verifying...' : 'Verify selfie'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Photo upload */}
            <div>
              <label className="label-text">
                Your Photo <span className="text-red-400">*</span>
              </label>

              {!photoPreview ? (
                <button
                  onClick={() => fileRef.current.click()}
                  className="w-full border-2 border-dashed border-navy-500 rounded-lg p-10 flex flex-col items-center gap-3 hover:border-cyan-400/50 transition-colors"
                >
                  <Camera className="w-8 h-8 text-gray-500" />
                  <span className="text-white font-medium">Upload a photo of yourself</span>
                  <span className="text-gray-500 text-sm">We'll scan for unauthorized use across the web</span>
                  <span className="text-gray-600 text-xs font-mono">JPG, PNG, WEBP</span>
                </button>
              ) : (
                <div className="flex items-center gap-4 bg-navy-700 border border-navy-500 rounded-lg p-4">
                  <img src={photoPreview} alt="Preview" className="w-12 h-12 rounded-full object-cover" />
                  <div className="flex-1">
                    <p className="text-white font-medium">Photo selected</p>
                    <p className="text-cyan-400 text-sm font-mono">Ready to scan your facial signature</p>
                  </div>
                  <button onClick={() => { setPhoto(null); setPhotoPreview(null) }}>
                    <X className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoSelect} />
            </div>

            {/* Authorization consent */}
            <button
              className="flex items-start gap-3 text-left w-full"
              onClick={() => setAgreed(!agreed)}
            >
              <div className="mt-0.5 flex-shrink-0">
                {agreed
                  ? <CheckSquare className="w-5 h-5 text-cyan-400" />
                  : <Square className="w-5 h-5 text-gray-500" />}
              </div>
              <p className="text-sm text-gray-300">
                I authorize FaceRights to transmit privacy and data-access requests on my behalf. I confirm that the photo is of me and that the jurisdiction I select reflects my current state of residence.
              </p>
            </button>
            <BiometricConsent consent={consent} onChange={setConsent} fullName={form.fullName} />

            {error && <p className="text-red-400 text-sm font-mono">{error}</p>}

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border border-navy-500 text-gray-400 py-3 rounded hover:border-gray-500 transition-colors"
              >
                Back
              </button>
              <button
                className="flex-1 btn-cyan justify-center"
                disabled={
                  !form.state || !photo || !agreed || loading ||
                  !isConsentSigned(consent, form.fullName) ||
                  (locationMismatch && !residencyCertified)
                }
                onClick={handleSubmit}
              >
                {loading ? (
                  <span className="font-mono text-sm animate-pulse-glow">Processing...</span>
                ) : (
                  <>Begin facial scan <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
