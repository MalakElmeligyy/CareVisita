import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { registerPatient } from '../api/auth'
import useAuth, { homePathForRole } from '../context/useAuth'
import {
  PASSWORD_RULES,
  validateDateOfBirth,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../utils/validation'
import { toDateInputValue } from '../utils/format'

const EMPTY = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
}

function validate(form) {
  return {
    fullName: validateFullName(form.fullName),
    email: validateEmail(form.email),
    password: validatePassword(form.password),
    phone: validatePhone(form.phone),
    dateOfBirth: validateDateOfBirth(form.dateOfBirth),
    gender: form.gender ? '' : 'Select a gender.',
  }
}

function Register() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={homePathForRole(user.role)} replace />

  function update(event) {
    const { id, value } = event.target
    setForm((current) => ({ ...current, [id]: value }))
    setErrors((current) => ({ ...current, [id]: '' }))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setSubmitting(true)
    setFormError('')
    try {
      await registerPatient({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      })
      navigate('/login', {
        replace: true,
        state: { message: 'Account created. Log in to continue.' },
      })
    } catch (error) {
      if (error.errors) setErrors((current) => ({ ...current, ...error.errors }))
      setFormError(
        error.status === 409
          ? 'An account with this email already exists.'
          : error.message
      )
    } finally {
      setSubmitting(false)
    }
  }

  const field = (id, label, props = {}) => (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        value={form[id]}
        onChange={update}
        aria-invalid={!!errors[id]}
        {...props}
      />
      {errors[id] && <span className="field-error">{errors[id]}</span>}
    </>
  )

  return (
    <div className="login-page">
      <div className="login-container register-container">
        <Link to="/" className="login-logo">
          CareVista
        </Link>

        <h1>Create Your Account</h1>
        <p>Join CareVista and make managing your healthcare easier.</p>

        {formError && (
          <div className="form-error" role="alert">
            {formError}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {field('fullName', 'Full Name', {
            type: 'text',
            placeholder: 'Enter your full name',
            autoComplete: 'name',
          })}
          {field('email', 'Email Address', {
            type: 'email',
            placeholder: 'Enter your email',
            autoComplete: 'email',
          })}
          {field('password', 'Password', {
            type: 'password',
            placeholder: 'Create a password',
            autoComplete: 'new-password',
          })}

          <ul className="password-rules" aria-label="Password requirements">
            {PASSWORD_RULES.map((rule) => (
              <li
                key={rule.id}
                className={rule.test(form.password) ? 'met' : ''}
              >
                {rule.label}
              </li>
            ))}
          </ul>

          {field('phone', 'Phone Number', {
            type: 'tel',
            placeholder: '01XXXXXXXXX',
            autoComplete: 'tel',
          })}
          {field('dateOfBirth', 'Date of Birth', {
            type: 'date',
            max: toDateInputValue(),
          })}

          <label htmlFor="gender">Gender</label>
          <select
            id="gender"
            value={form.gender}
            onChange={update}
            aria-invalid={!!errors.gender}
          >
            <option value="" disabled>
              Select your gender
            </option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
          {errors.gender && <span className="field-error">{errors.gender}</span>}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="login-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
