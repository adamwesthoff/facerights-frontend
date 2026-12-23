import { Link } from 'react-router-dom'

export default function TermsCheckbox({ checked, onChange }) {
  return (
    <label className="flex items-start gap-3 text-sm text-gray-300 cursor-pointer">
      <input type="checkbox" className="mt-1 accent-cyan-400" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        I am 18 or older, I agree to the <Link to="/terms" target="_blank" className="text-cyan-400 underline">Terms of use</Link>, and I have read
        the <Link to="/privacy" target="_blank" className="text-cyan-400 underline">Privacy policy</Link>.
      </span>
    </label>
  )
}
