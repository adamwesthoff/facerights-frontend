import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { auth as authApi, errorText } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function VerifyEmail() {
  const { setUser } = useAuth()
  const [message, setMessage] = useState('Confirming your email...')

  useEffect(() => {
    authApi.verifyEmail(window.location.hash.slice(1))
      .then(async () => {
        setMessage('Your email is confirmed.')
        if (localStorage.getItem('fr_token')) setUser((await authApi.me()).data)
      })
      .catch((err) => setMessage(errorText(err, 'This link is invalid or has expired. Sign in and ask for a new one.')))
  }, [setUser])

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col items-center justify-center px-4 text-center space-y-6">
      <p role="status" className="text-white text-lg">{message}</p>
      <Link to="/dashboard" className="btn-cyan">Go to FaceRights</Link>
    </div>
  )
}
