import { Link } from 'react-router-dom'
import useAuth from '../../context/useAuth'

const TILES = [
  ['/admin/users', '👥', 'Users', 'View, edit, activate or deactivate accounts and reset passwords.'],
  ['/admin/doctors', '🩺', 'Doctors', 'Create doctor accounts and manage professional profiles.'],
  ['/admin/specializations', '🏷️', 'Specializations', 'Add and edit medical specializations.'],
  ['/admin/appointments', '📅', 'Appointments', 'See and filter every appointment in the clinic.'],
  ['/admin/billing', '🧾', 'Billing', 'Review payments and record cash received.'],
  ['/admin/reviews', '⭐', 'Reviews', 'Moderate doctor reviews.'],
]

function AdminDashboard() {
  const { user } = useAuth()
  return (
    <>
      <section className="dashboard-welcome">
        <div>
          <h1>Welcome, {user.fullName}</h1>
          <p>Manage users, doctors, appointments and billing.</p>
        </div>
      </section>
      <div className="quick-actions-grid three">
        {TILES.map(([to, icon, title, text]) => (
          <Link key={to} to={to} className="quick-action-card">
            <span>{icon}</span><h3>{title}</h3><p>{text}</p>
          </Link>
        ))}
      </div>
    </>
  )
}

export default AdminDashboard
