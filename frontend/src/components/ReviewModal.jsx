import { useState } from 'react'
import Modal from './Modal'
import { StarPicker } from './Stars'
import { submitReview, updateReview } from '../api/reviews'
import useToast from '../context/useToast'

// Create a review (pass appointment + doctorId) or edit one (pass review).
function ReviewModal({ review, appointmentId, doctorId, doctorName, onClose, onSaved }) {
  const toast = useToast()
  const editing = !!review
  const [rating, setRating] = useState(review?.rating || 0)
  const [comment, setComment] = useState(review?.comment || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (rating < 1) {
      setError('Choose a rating from 1 to 5 stars.')
      return
    }
    setSaving(true)
    setError('')
    try {
      if (editing) {
        await updateReview(review.reviewId ?? review.id, { rating, comment: comment.trim() })
        toast.success('Review updated.')
      } else {
        await submitReview({ appointmentId, doctorId, rating, comment: comment.trim() })
        toast.success('Review submitted. Thank you for your feedback.')
      }
      onSaved()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal
      title={editing ? 'Edit your review' : `Review ${doctorName || 'your doctor'}`}
      onClose={saving ? () => {} : onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Submit review'}
          </button>
        </>
      }
    >
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-field">
        <label>Your rating</label>
        <StarPicker value={rating} onChange={(n) => { setRating(n); setError('') }} />
      </div>
      <div className="form-field">
        <label htmlFor="reviewComment">Your feedback</label>
        <textarea
          id="reviewComment"
          rows={4}
          maxLength={1000}
          placeholder="How was your visit?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
    </Modal>
  )
}

export default ReviewModal
