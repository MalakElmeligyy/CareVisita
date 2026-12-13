import { useContext } from 'react'
import { AuthContext } from './authContextValue'

export default function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}

export function homePathForRole(role) {
  if (role === 'DOCTOR') return '/doctor'
  if (role === 'ADMIN') return '/admin'
  return '/patient-dashboard'
}
