// Read-only star display.
export function Stars({ value, size = 16 }) {
  const rounded = Math.round(Number(value) || 0)
  return (
    <span
      className="stars"
      style={{ fontSize: size }}
      role="img"
      aria-label={`${rounded} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rounded ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  )
}

// Doctor's overall rating, or the required "No ratings yet" message (FR-26).
export function RatingSummary({ rating }) {
  if (rating === null || rating === undefined || Number(rating) === 0) {
    return <span className="rating-none">No ratings yet</span>
  }
  return (
    <span className="rating-summary">
      <Stars value={rating} />
      <strong>{Number(rating).toFixed(1)}</strong>
    </span>
  )
}

// Clickable 1–5 star picker.
export function StarPicker({ value, onChange }) {
  return (
    <div className="star-picker" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= value ? 'star on' : 'star'}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  )
}
