import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, FileText, ExternalLink } from 'lucide-react'
import { legal as legalApi, errorText } from '../api/client'
import { COMPANIES, CATEGORIES } from '../data/companies'

export default function Discover() {
  const navigate = useNavigate()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState('')

  const prepare = async (name) => {
    setBusy(name)
    try {
      const res = await legalApi.prepare(name)
      navigate(`/requests/${res.data.id}`)
    } catch (err) {
      const detail = errorText(err, 'The draft was not created. Please try again.')
      alert(detail === 'terms_required' ? 'Please accept the terms at the top of the page first.' : detail)
    } finally {
      setBusy('')
    }
  }

  const filtered = COMPANIES.filter(
    (c) => (category === 'All' || c.category === category) && c.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Companies</h1>
        <p className="text-gray-400 text-sm mt-1">
          A listing does not mean the company has your data or did anything wrong. FaceRights is not affiliated with any of them,
          and their names belong to their owners. Many prefer their own web form, so check their privacy page.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2 flex-wrap">
          {['All', ...CATEGORIES].map((key) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border ${
                category === key ? 'bg-cyan-400 text-navy-900 border-cyan-400' : 'border-navy-600 text-gray-400 hover:text-gray-300'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <input aria-label="Search companies" className="input-field pl-9 py-1.5 text-sm w-full sm:w-56" placeholder="Search companies..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-gray-500 font-mono text-sm">No companies match.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((company) => (
            <div key={company.name} className="card p-5 flex flex-col gap-4">
              <div>
                <p className="text-white font-semibold truncate">{company.name}</p>
                <p className="text-gray-500 text-xs font-mono mt-0.5">{company.category}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-navy-700 mt-auto">
                <a href={company.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-gray-400 hover:text-white">
                  Their privacy page <ExternalLink className="w-3 h-3" />
                </a>
                <button onClick={() => prepare(company.name)} disabled={!!busy} className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold bg-cyan-400 text-navy-900 hover:bg-cyan-500 disabled:opacity-40">
                  <FileText className="w-3 h-3" />
                  {busy === company.name ? 'Preparing...' : 'Prepare request'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
