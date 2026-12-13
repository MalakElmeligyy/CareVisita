import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState, ErrorState, LoadingState } from '../../components/PageState'
import { RatingSummary, Stars } from '../../components/Stars'
import { getDoctorReviews } from '../../api/doctors'
import useAsync from '../../utils/useAsync'
import useMyDoctorProfile from '../../utils/useMyDoctorProfile'
import { asList, formatDate } from '../../utils/format'

function Reviews({ profile }) {
  const state = useAsync(async () => asList(await getDoctorReviews(profile.doctorId)), [profile.doctorId])
  return (
    <>
      <section className="panel rating-panel">
        <h2>Overall rating</h2>
        <RatingSummary rating={profile.averageRating} />
      </section>
      <AsyncView state={state} loadingLabel="Loading reviews…">
        {(reviews) =>
          reviews.length === 0 ? (
            <EmptyState icon="⭐" title="No ratings yet">Reviews from your patients will appear here.</EmptyState>
          ) : (
            <ul className="card-list">
              {reviews.map((r) => (
                <li key={r.reviewId ?? r.id} className="appt-card">
                  <div className="appt-main">
                    <Stars value={r.rating} />
                    {r.comment && <p>{r.comment}</p>}
                    <p className="muted small">{r.patientName || 'Patient'}{r.createdAt ? ` · ${formatDate(r.createdAt)}` : ''}</p>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </AsyncView>
    </>
  )
}

function DoctorReviews() {
  const { loading, error, profile, reload } = useMyDoctorProfile()
  return (
    <>
      <PageHeader title="My Reviews" subtitle="What patients say about you. Reviews are read-only." />
      {loading ? <LoadingState />
        : error ? <ErrorState message={error} onRetry={reload} />
        : !profile ? <ErrorState message="Your professional profile hasn't been created yet. Ask the clinic admin to set it up." />
        : <Reviews profile={profile} />}
    </>
  )
}

export default DoctorReviews
