import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Onboarding from './pages/Onboarding'
import ScanResults from './pages/ScanResults'
import Dashboard from './pages/Dashboard'
import Discover from './pages/Discover'
import MyRequests from './pages/MyRequests'
import RequestDetail from './pages/RequestDetail'
import Pricing from './pages/Pricing'
import Billing from './pages/Billing'
import Login from './pages/Login'
import VerifySelfie from './pages/VerifySelfie'
import StateRights from './pages/StateRights'
import Privacy from './pages/Privacy'
import MyData from './pages/MyData'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? children : <Navigate to="/" replace />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
          <Route path="/onboarding" element={<PublicRoute><Onboarding /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route
            path="/verify-selfie"
            element={<PrivateRoute><Layout><VerifySelfie /></Layout></PrivateRoute>}
          />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route
            path="/my-data"
            element={<PrivateRoute><Layout><MyData /></Layout></PrivateRoute>}
          />
          <Route
            path="/rights"
            element={<PrivateRoute><Layout><StateRights /></Layout></PrivateRoute>}
          />
          <Route path="/scan" element={<PrivateRoute><ScanResults /></PrivateRoute>} />
          <Route
            path="/dashboard"
            element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>}
          />
          <Route
            path="/discover"
            element={<PrivateRoute><Layout><Discover /></Layout></PrivateRoute>}
          />
          <Route
            path="/requests"
            element={<PrivateRoute><Layout><MyRequests /></Layout></PrivateRoute>}
          />
          <Route
            path="/requests/:id"
            element={<PrivateRoute><Layout><RequestDetail /></Layout></PrivateRoute>}
          />
          <Route
            path="/billing"
            element={<PrivateRoute><Layout><Billing /></Layout></PrivateRoute>}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
