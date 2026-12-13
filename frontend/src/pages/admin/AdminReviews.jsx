import { useState } from 'react'
import { getDoctorReviews } from '../../api/doctors'
import { deleteReview } from '../../api/reviews'
import ConfirmDialog from '../../components/ConfirmDialog'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState, ErrorState, LoadingState } from '../../components/PageState'
import { Stars } from '../../components/Stars'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import useDoctors from '../../utils/useDoctors'
import { asList, formatDate } from '../../utils/format'

function ReviewList({ doctorId }) {
  const toast = useToast()
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const state = useAsync(async () => asList(await getDoctorReviews(doctorId)), [doctorId])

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
      <AsyncView state={state} loadingLabel="Loading reviews…">
        {(reviews) => reviews.length === 0 ? <EmptyState icon="⭐" title="No reviews">This doctor has no published reviews.</EmptyState> : (
          <ul className="card-list">
            {reviews.map((r) => (
              <li key={r.reviewId ?? r.id} className="appt-card">
                <div className="appt-main">
                  <Stars value={r.rating} />
                  {r.comment && <p>{r.comment}</p>}
                  <p className="muted small">{r.patientName || 'Patient'}{r.createdAt ? ` · ${formatDate(r.createdAt)}` : ''}</p>
                </div>
                <div className="appt-actions">
                  <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setDeleting(r)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </AsyncView>
      {deleting && (
        <ConfirmDialog title="Delete this review?" confirmLabel="Yes, delete review" danger busy={busy} onConfirm={handleDelete} onCancel={() => setDeleting(null)}>
          <p>The review is removed for good and the doctor's overall rating is recalculated.</p>
        </ConfirmDialog>
      )}
    </>
  )
}

function AdminReviews() {
  const { loading, error, doctors, reload } = useDoctors()
  const [doctorId, setDoctorId] = useState('')

  return (
    <>
      <PageHeader title="Reviews" subtitle="Choose a doctor to see and moderate their reviews." />
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="toolbar">
            <select aria-label="Doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">Select a doctor…</option>
              {doctors.map((d) => <option key={d.doctorId} value={d.doctorId}>{d.fullName} — {d.specialization}</option>)}
            </select>
          </div>
          {doctorId ? <ReviewList doctorId={doctorId} /> : <EmptyState icon="⭐" title="Select a doctor">Their reviews will appear here.</EmptyState>}
        </>
      )}
    </>
  )
}

export default AdminReviews
