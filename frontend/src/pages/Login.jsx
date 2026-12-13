import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import useAuth, { homePathForRole } from '../context/useAuth'
import { validateEmail } from '../utils/validation'

function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const notice = location.state?.message

  if (user) return <Navigate to={homePathForRole(user.role)} replace />

  function update(event) {
    const { id, value } = event.target
    setForm((current) => ({ ...current, [id]: value }))
    setErrors((current) => ({ ...current, [id]: '' }))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {
      email: validateEmail(form.email),
      password: form.password ? '' : 'Enter your password.',
    }
    setErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) return

    setSubmitting(true)
    setFormError('')
    try {
      const signedIn = await login({
        email: form.email.trim(),
        password: form.password,
      })
      const from = location.state?.from
      // Only return to the saved page if this role may open it.
      const target =
        from && signedIn.role === 'PATIENT' && !from.startsWith('/doctor/') && !from.startsWith('/admin')
          ? from
          : homePathForRole(signedIn.role)
      navigate(target, { replace: true })
    } catch (error) {
      setFormError(
        error.status === 401 || error.status === 403
          ? 'Email or password is incorrect, or the account is deactivated.'
          : error.message
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <Link to="/" className="login-logo">
          CareVista
        </Link>

        <h1>Welcome Back</h1>
        <p>Log in to your CareVista account.</p>

        {notice && <div className="form-notice">{notice}</div>}
        {formError && (
          <div className="form-error" role="alert">
            {formError}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            placeholder="Enter your email"
            autoComplete="email"
            value={form.email}
            onChange={update}
            aria-invalid={!!errors.email}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}

          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={form.password}
            onChange={update}
            aria-invalid={!!errors.password}
          />
          {errors.password && (
            <span className="field-error">{errors.password}</span>
          )}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log In'}
          </button>
        </form>

        <p className="login-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
