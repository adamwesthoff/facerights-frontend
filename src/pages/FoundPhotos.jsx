import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, ExternalLink } from 'lucide-react'
import { legal as legalApi, errorText } from '../api/client'

const MAX_LINKS = 20

const OPT_OUTS = [
  { name: 'PimEyes opt-out', url: 'https://pimeyes.com/en/opt-out-request-form' },
  { name: 'FaceCheck.ID removal', url: 'https://facecheck.id/Face-Search/RemoveMyPhotos' },
]

const SKIPPED = {
  search_page: 'This is a search results page. Open the result and paste the address of the website showing the photo.',
  not_a_link: 'This is not a web address.',
}

export default function FoundPhotos() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [me, setMe] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const links = text.split('\n').map((line) => line.trim()).filter(Boolean)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = (await legalApi.removals(links, me)).data
      setResult(data)
      // Keep only the lines that still need fixing.
      setText(data.skipped.map((s) => s.link).join('\n'))
    } catch (err) {
      setError(errorText(err, 'That did not save. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Found Photos</h1>
        <p className="text-gray-400 text-sm mt-1">
          Found a photo of yourself somewhere you do not want it? Paste the page addresses and we will write a removal
          request for each website. You send them yourself. A website may refuse or not reply.
        </p>
      </div>

      <form onSubmit={submit} className="card p-5 space-y-4">
        <div>
          <label className="label-text" htmlFor="links">Page addresses, one per line (up to {MAX_LINKS})</label>
          <textarea
            id="links"
            rows={6}
            className="input-field py-2 font-mono text-sm"
            placeholder="https://example.com/page-with-my-photo"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="text-gray-500 text-xs mt-1">
            We save these addresses with your requests. We do not open them, scan faces or keep photos.
          </p>
        </div>
        <label className="flex items-start gap-3 text-sm text-gray-300 cursor-pointer">
          <input type="checkbox" className="mt-1 accent-cyan-400" checked={me} onChange={(e) => setMe(e.target.checked)} />
          <span>I am the person in these photos.</span>
        </label>
        {links.length > MAX_LINKS && <p className="text-amber-300 text-sm">That is {links.length} addresses. Send up to {MAX_LINKS} at a time.</p>}
        <button type="submit" disabled={busy || !me || !links.length || links.length > MAX_LINKS} className="btn-cyan disabled:opacity-40">
          {busy ? 'Writing...' : 'Write my requests'}
        </button>
        {error && <p role="alert" className="text-red-400 text-sm">{error}</p>}
      </form>

      {result && (
        <div className="space-y-2" role="status">
          {result.requests.length > 0 && <h2 className="text-white font-semibold">Ready to review and send</h2>}
          {result.requests.map((req) => (
            <button key={req.id} onClick={() => navigate(`/requests/${req.id}`)} className="w-full card p-4 flex items-center gap-4 text-left hover:border-navy-500">
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold truncate">{req.company_name}</p>
                <p className="text-gray-500 text-xs font-mono mt-1">Ref: {req.reference_number}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          ))}
          {result.skipped.length > 0 && (
            <div className="card p-4 space-y-2 border border-amber-500/30">
              <p className="text-amber-200 text-sm font-semibold">Not used</p>
              {result.skipped.map((s) => (
                <p key={s.link} className="text-xs text-gray-400">
                  <span className="font-mono break-all">{s.link}</span><br />{SKIPPED[s.reason]}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="card p-5 space-y-3 text-sm">
        <h2 className="text-white font-semibold">Where to look, and how to opt out</h2>
        <p className="text-gray-400">
          Search your own face on a service you choose. That service gets your photo, so read its terms first.
          Opting out of a search service does not take the photo off the website that shows it.
        </p>
        {OPT_OUTS.map((o) => (
          <a key={o.url} href={o.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-cyan-400 underline">
            {o.name} <ExternalLink className="w-3 h-3" />
          </a>
        ))}
        <p className="text-gray-500 text-xs">These ask for a photo or ID. FaceRights is not connected to them.</p>
      </div>

      <p className="card p-4 text-sm text-gray-300 border border-amber-500/30">
        Is it an intimate or sexual image? Use{' '}
        <a href="https://stopncii.org/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline">StopNCII.org</a>{' '}
        and report it on the site itself. Faster removal rules can apply to those images.
      </p>
    </div>
  )
}
