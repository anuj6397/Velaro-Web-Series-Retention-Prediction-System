import { AnimatePresence } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AppShell from './layouts/AppShell'
import AdminShell from './layouts/AdminShell'
import HomePage from './pages/HomePage/HomePage'
import LoginPage from './pages/LoginPage/LoginPage'
import AdminPage from './pages/AdminPage/AdminPage'
import SignupPage from './pages/SignupPage/SignupPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage/ForgotPasswordPage'
import DetailsPage from './pages/DetailsPage/DetailsPage'
import WatchPage from './pages/WatchPage/WatchPage'
import AnalyticsPage from './pages/AnalyticsPage/AnalyticsPage'
import HistoryPage from './pages/HistoryPage/HistoryPage'
import ProfilePage from './pages/ProfilePage/ProfilePage'
import NotFoundPage from './pages/NotFoundPage/NotFoundPage'
import { useAuth } from './hooks/useAuth'

function PublicRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, adminAccessEnabled } = useAuth()
  if (!isAuthenticated) {
    return children
  }
  if (adminOnly) {
    return <Navigate to={isAdmin && adminAccessEnabled ? "/admin" : "/"} replace />
  }
  return <Navigate to={isAdmin && adminAccessEnabled ? "/admin" : "/"} replace />
}

function App() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route
          element={
            <ProtectedRoute adminOnly>
              <AdminShell />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminPage />} />
        </Route>
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<HomePage />} />
          <Route path="/details/:mediaType/:tmdbId" element={<DetailsPage />} />
          <Route path="/watch/:mediaType/:tmdbId" element={<WatchPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default App
