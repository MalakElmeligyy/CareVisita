const TONES = {
  CONFIRMED: 'green',
  PAID: 'green',
  COMPLETED: 'blue',
  PENDING: 'amber',
  UNPAID: 'amber',
  CANCELLED: 'grey',
  FAILED: 'red',
  REFUNDED: 'purple',
}

function StatusBadge({ status }) {
  if (!status) return null
  const label = status.charAt(0) + status.slice(1).toLowerCase()
  return (
    <span className={`badge badge-${TONES[status] || 'grey'}`}>{label}</span>
  )
}

export default StatusBadge
