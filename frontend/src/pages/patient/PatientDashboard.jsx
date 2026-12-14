import { Link } from 'react-router-dom'
import { getMyAppointments } from '../../api/appointments'
import { AsyncView, EmptyState } from '../../components/PageState'
import StatusBadge from '../../components/StatusBadge'
import useAuth from '../../context/useAuth'
import useAsync from '../../utils/useAsync'
import useDoctors from '../../utils/useDoctors'
import { asList, formatDateTime } from '../../utils/format'

function PatientDashboard() {
  const { user } = useAuth()
  const state = useAsync(async () => asList(await getMyAppointments()), [])
  const { byId } = useDoctors()

  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <h1>Welcome back, {user.fullName.split(' ')[0]}</h1>
          <p>Manage your healthcare and keep track of your appointments.</p>
        </div>
        <Link to="/doctors" className="btn btn-primary">+ Book an Appointment</Link>
      </section>

      <AsyncView state={state} loadingLabel="Loading your appointments…">
        {(appointments) => {
          const upcoming = appointments
            .filter((a) => ['PENDING', 'CONFIRMED'].includes(a.status) && new Date(a.endTime) > new Date())
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
          const completed = appointments.filter((a) => a.status === 'COMPLETED')

          return (
            <>
              <section className="dashboard-stats">
                <div className="dashboard-stat-card">
                  <span className="stat-icon">📅</span>
                  <div><h3>Upcoming Appointments</h3><p>{upcoming.length}</p></div>
                </div>
                <div className="dashboard-stat-card">
                  <span className="stat-icon">✓</span>
                  <div><h3>Completed Appointments</h3><p>{completed.length}</p></div>
                </div>
                <div className="dashboard-stat-card">
                  <span className="stat-icon">👨‍⚕️</span>
                  <div><h3>Available Doctors</h3><p><Link to="/doctors">Explore</Link></p></div>
                </div>
              </section>

              <section className="dashboard-section">
                <div className="dashboard-section-heading">
                  <div>
                    <h2>Upcoming Appointments</h2>
                    <p>Your scheduled clinic visits.</p>
                  </div>
                  <Link to="/appointments">View all</Link>
                </div>

                {upcoming.length === 0 ? (
                  <EmptyState
                    icon="📅"
                    title="No upcoming appointments"
                    action={<Link to="/doctors" className="btn btn-primary">Find a Doctor</Link>}
                  >
                    You haven't booked any appointments yet.
                  </EmptyState>
                ) : (
                  <ul className="row-list">
                    {upcoming.slice(0, 3).map((a) => (
                      <li key={a.appointmentId} className="row-item">
                        <div>
                          <strong>{byId[a.doctorId]?.fullName || `Doctor #${a.doctorId}`}</strong>
                          <span className="muted">{byId[a.doctorId]?.specialization}</span>
                        </div>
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

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Everything you need, in one place.</p>
          </div>
        </div>
        <div className="quick-actions-grid">
          <Link to="/doctors" className="quick-action-card">
            <span>🔍</span><h3>Find a Doctor</h3><p>Browse doctors and specialties.</p>
          </Link>
          <Link to="/appointments" className="quick-action-card">
            <span>📋</span><h3>My Appointments</h3><p>View and manage your bookings.</p>
          </Link>
          <Link to="/billing" className="quick-action-card">
            <span>🧾</span><h3>Billing</h3><p>Invoices and payment history.</p>
          </Link>
          <Link to="/profile" className="quick-action-card">
            <span>👤</span><h3>My Profile</h3><p>View your personal information.</p>
          </Link>
        </div>
      </section>
    </>
  )
}

export default PatientDashboard
