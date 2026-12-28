import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Shield, LayoutDashboard, Search, FileText, LogOut, Scale, Database, Image } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/discover', icon: Search, label: 'Companies' },
  { to: '/found', icon: Image, label: 'Found Photos' },
  { to: '/requests', icon: FileText, label: 'My Requests' },
  { to: '/rights', icon: Scale, label: 'State Rights' },
  { to: '/my-data', icon: Database, label: 'My Data' },
]

// onNavigate lets the phone menu close itself after a tap.
export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className="w-64 flex-shrink-0 bg-navy-900 border-r border-navy-700 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-navy-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-navy-700 border border-cyan-400/40 flex items-center justify-center">
            <Shield className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="font-bold text-white tracking-wide">FaceRights</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/20'
                  : 'text-gray-400 hover:text-white hover:bg-navy-700'
              }`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom: plan badge + user + logout */}
      <div className="px-3 pb-4 space-y-3 border-t border-navy-700 pt-4">
        <div className="mx-2 flex items-center gap-2 bg-navy-700 border border-navy-600 rounded-lg px-3 py-2">
          <span className="text-xs font-mono text-gray-400 font-bold tracking-wider">FREE SERVICE</span>
        </div>

        {user && (
          <div className="px-3 py-2">
            <p className="text-xs text-gray-500 font-mono truncate">{user.email}</p>
            <p className="text-sm text-white font-medium truncate">{user.full_name || 'Account'}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-navy-700 transition-colors"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          Sign out
        </button>
        <p className="px-3 text-xs text-gray-500 flex gap-3">
          <Link to="/terms" onClick={onNavigate} className="hover:text-white underline">Terms</Link>
          <Link to="/privacy" onClick={onNavigate} className="hover:text-white underline">Privacy</Link>
        </p>
      </div>
    </aside>
  )
}
