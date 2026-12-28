import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Discover from './pages/Discover'
import MyRequests from './pages/MyRequests'
import RequestDetail from './pages/RequestDetail'
import Login from './pages/Login'
import StateRights from './pages/StateRights'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import MyData from './pages/MyData'
import VerifyEmail from './pages/VerifyEmail'
import FoundPhotos from './pages/FoundPhotos'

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
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route
            path="/my-data"
            element={<PrivateRoute><Layout><MyData /></Layout></PrivateRoute>}
          />
          <Route
            path="/rights"
            element={<PrivateRoute><Layout><StateRights /></Layout></PrivateRoute>}
          />
          <Route
            path="/dashboard"
            element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>}
          />
          <Route
            path="/discover"
            element={<PrivateRoute><Layout><Discover /></Layout></PrivateRoute>}
          />
          <Route
            path="/found"
            element={<PrivateRoute><Layout><FoundPhotos /></Layout></PrivateRoute>}
          />
          <Route
            path="/requests"
            element={<PrivateRoute><Layout><MyRequests /></Layout></PrivateRoute>}
          />
          <Route
            path="/requests/:id"
            element={<PrivateRoute><Layout><RequestDetail /></Layout></PrivateRoute>}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
