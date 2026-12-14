import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth, { homePathForRole } from '../context/useAuth'
import { LoadingState } from './PageState'

// Blocks pages for signed-out users and for users with the wrong role.
function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingState label="Checking your session…" fullPage />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
