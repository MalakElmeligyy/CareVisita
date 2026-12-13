import { useState } from 'react'
import { deleteReview, getMyReviews } from '../../api/reviews'
import ConfirmDialog from '../../components/ConfirmDialog'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import ReviewModal from '../../components/ReviewModal'
import { Stars } from '../../components/Stars'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import useDoctors from '../../utils/useDoctors'
import { asList, formatDate } from '../../utils/format'

function MyReviews() {
  const toast = useToast()
  const { byId } = useDoctors()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const state = useAsync(async () => asList(await getMyReviews()), [])

  async function handleDelete() {
    setBusy(true)
    try {
      await deleteReview(deleting.reviewId ?? deleting.id)
      toast.success('Review deleted.')
      setDeleting(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
      setDeleting(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="My Reviews"
        subtitle="Reviews you've written after completed appointments. To write a new one, open My Appointments."
      />
      <AsyncView state={state} loadingLabel="Loading your reviews…">
        {(reviews) =>
          reviews.length === 0 ? (
            <EmptyState icon="⭐" title="No reviews yet">
              After a visit is marked completed, you can rate your doctor from My Appointments.
            </EmptyState>
          ) : (
            <ul className="card-list">
              {reviews.map((r) => (
                <li key={r.reviewId ?? r.id} className="appt-card">
                  <div className="appt-main">
                    <h3>{r.doctorName || byId[r.doctorId]?.fullName || `Doctor #${r.doctorId}`}</h3>
                    <Stars value={r.rating} />
                    {r.comment && <p>{r.comment}</p>}
                    {r.createdAt && <p className="muted small">{formatDate(r.createdAt)}</p>}
                  </div>
                  <div className="appt-actions">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(r)}>Edit</button>
                    <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setDeleting(r)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </AsyncView>

      {editing && (
        <ReviewModal
          review={editing}
          doctorName={byId[editing.doctorId]?.fullName}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); state.reload() }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this review?"
          confirmLabel="Yes, delete review"
          danger
          busy={busy}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        >
          <p>This removes your rating and feedback and updates the doctor's overall rating.</p>
        </ConfirmDialog>
      )}
    </>
  )
}

export default MyReviews
