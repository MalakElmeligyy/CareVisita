import { Link } from 'react-router-dom'
import { getDoctorAppointments } from '../../api/appointments'
import { AsyncView, EmptyState } from '../../components/PageState'
import StatusBadge from '../../components/StatusBadge'
import { RatingSummary } from '../../components/Stars'
import useAuth from '../../context/useAuth'
import useAsync from '../../utils/useAsync'
import useMyDoctorProfile from '../../utils/useMyDoctorProfile'
import { asList, formatDateTime, hasEnded } from '../../utils/format'

function DoctorDashboard() {
  const { user } = useAuth()
  const { profile } = useMyDoctorProfile()
  const state = useAsync(async () => asList(await getDoctorAppointments()), [])

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <h1>Welcome, {user.fullName}</h1>
          <p>Your appointments and schedule at a glance.</p>
        </div>
        <Link to="/doctor/availability" className="btn btn-primary">Manage availability</Link>
      </section>

      <AsyncView state={state} loadingLabel="Loading your appointments…">
        {(appointments) => {
          const upcoming = appointments
            .filter((a) => a.status === 'CONFIRMED' && !hasEnded(a))
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
          const toComplete = appointments.filter((a) => a.status === 'CONFIRMED' && hasEnded(a))
          const completed = appointments.filter((a) => a.status === 'COMPLETED')

          return (
            <>
              <section className="dashboard-stats four">
                <div className="dashboard-stat-card"><span className="stat-icon">📅</span><div><h3>Upcoming</h3><p>{upcoming.length}</p></div></div>
                <div className="dashboard-stat-card"><span className="stat-icon">📝</span><div><h3>Ready to complete</h3><p>{toComplete.length}</p></div></div>
                <div className="dashboard-stat-card"><span className="stat-icon">✓</span><div><h3>Completed</h3><p>{completed.length}</p></div></div>
                <div className="dashboard-stat-card"><span className="stat-icon">⭐</span><div><h3>Overall rating</h3><p className="rating-line"><RatingSummary rating={profile?.averageRating} /></p></div></div>
              </section>

              {toComplete.length > 0 && (
                <div className="form-notice">
                  {toComplete.length} finished {toComplete.length === 1 ? 'appointment is' : 'appointments are'} waiting to be marked completed.{' '}
                  <Link to="/doctor/appointments">Review them</Link>
                </div>
              )}

              <section className="dashboard-section">
                <div className="dashboard-section-heading">
                  <div><h2>Next appointments</h2><p>Confirmed visits coming up.</p></div>
                  <Link to="/doctor/appointments">View all</Link>
                </div>
                {upcoming.length === 0 ? (
                  <EmptyState icon="📅" title="No upcoming appointments">Confirmed bookings will show up here.</EmptyState>
                ) : (
                  <ul className="row-list">
                    {upcoming.slice(0, 5).map((a) => (
                      <li key={a.appointmentId} className="row-item">
                        <strong>Patient #{a.patientId}</strong>
                        <span>{formatDateTime(a.startTime)}</span>
                        <StatusBadge status={a.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )
        }}
      </AsyncView>
    </>
  )
}

export default DoctorDashboard
