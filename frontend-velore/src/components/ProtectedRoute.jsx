import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import BrandLoader from './ui/BrandLoader'

function FullScreenMessage({ title, copy, offline = false }) {
  return <BrandLoader fullscreen size="xl" label={title} copy={offline ? copy : copy} />
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, adminAccessEnabled, loading, backendUnavailable, authError } = useAuth()

  if (loading) {
    return <FullScreenMessage title="Restoring your session" copy="Checking the saved token, restoring cached identity, and reconnecting to the backend." />
  }

  if (backendUnavailable) {
    return (
      <FullScreenMessage
        offline
        title="Backend reconnecting"
        copy={authError || 'Start the FastAPI API on http://127.0.0.1:8000 before opening the protected app.'}
      />
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && (!isAdmin || !adminAccessEnabled)) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
