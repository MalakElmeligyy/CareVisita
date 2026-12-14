// Validation rules from the SRS (FR-03) and the API contract.

export const NAME_RE = /^[A-Za-z\u0600-\u06FF ]{3,50}$/
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PHONE_RE = /^01[0125]\d{8}$/

export const PASSWORD_RULES = [
  { id: 'len', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'upper', label: 'An uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'A lowercase letter', test: (v) => /[a-z]/.test(v) },
  { id: 'digit', label: 'A number', test: (v) => /\d/.test(v) },
  {
    id: 'special',
    label: 'A special character',
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
]

export function isStrongPassword(value) {
  return PASSWORD_RULES.every((rule) => rule.test(value))
}

export function validateFullName(value) {
  if (!value.trim()) return 'Enter the full name.'
  if (!NAME_RE.test(value.trim()))
    return 'Use 3 to 50 letters and spaces only.'
  return ''
}

export function validateEmail(value) {
  if (!value.trim()) return 'Enter an email address.'
  if (!EMAIL_RE.test(value.trim())) return 'Enter a valid email address.'
  return ''
}

export function validatePassword(value) {
  if (!value) return 'Enter a password.'
  if (!isStrongPassword(value))
    return 'Password does not meet all the requirements below.'
  return ''
}

export function validatePhone(value) {
  if (!value.trim()) return 'Enter a phone number.'
  if (!PHONE_RE.test(value.trim()))
    return 'Use an Egyptian mobile number, e.g. 01012345678.'
  return ''
}

export function validateDateOfBirth(value) {
  if (!value) return 'Select a date of birth.'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return 'Enter a valid date.'
  if (date.getTime() > Date.now()) return 'Date of birth cannot be in the future.'
  if (date.getFullYear() < 1900) return 'Enter a valid date.'
  return ''
}
