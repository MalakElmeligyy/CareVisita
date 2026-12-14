// Accept either a plain array or a paged { content: [] } response.
export function asList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.content)) return data.content
  return []
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatTime(value) {
  if (!value) return '—'
  // Plain "HH:mm:ss" working-hour values
  if (/^\d{2}:\d{2}/.test(value)) {
    const [h, m] = value.split(':').map(Number)
    return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function formatDateTime(value) {
  if (!value) return '—'
  return `${formatDate(value)}, ${formatTime(value)}`
}

export function formatMoney(amount) {
  if (amount === null || amount === undefined || amount === '') return '—'
  return `${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} EGP`
}

// Local YYYY-MM-DD (avoids the UTC shift of toISOString)
export function toDateInputValue(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const HOURS_BEFORE_CHANGE = 6

// Cancel / reschedule are only allowed at least six hours before the start.
export function canChangeAppointment(appointment) {
  if (!appointment || !['PENDING', 'CONFIRMED'].includes(appointment.status)) {
    return false
  }
  const start = new Date(appointment.startTime).getTime()
  return start - Date.now() >= HOURS_BEFORE_CHANGE * 60 * 60 * 1000
}

export function hasEnded(appointment) {
  return new Date(appointment.endTime).getTime() <= Date.now()
}

export function initials(name = '') {
  const parts = name.replace(/^Dr\.?\s+/i, '').trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '?'
}

export const DAYS = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]

export function titleCase(value = '') {
  return value.charAt(0) + value.slice(1).toLowerCase()
}

export function paymentMethodLabel(method) {
  if (method === 'CASH_ON_ARRIVAL') return 'Cash on arrival'
  if (method === 'SIMULATED_ONLINE') return 'Simulated online'
  return method || '—'
}

export const SPECIALTY_ICONS = {
  cardiology: '🫀',
  neurology: '🧠',
  orthopedics: '🦴',
  ophthalmology: '👁️',
  dentistry: '🦷',
  'general medicine': '🩺',
}

export function specialtyIcon(name = '') {
  return SPECIALTY_ICONS[name.toLowerCase()] || '🩺'
}
