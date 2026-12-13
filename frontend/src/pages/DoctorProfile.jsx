import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  getDoctorById,
  getDoctorReviews,
  getDoctorVacations,
  getDoctorWorkingHours,
} from '../api/doctors'
import BookingModal from '../components/BookingModal'
import { AsyncView, EmptyState, ErrorState, LoadingState } from '../components/PageState'
import { RatingSummary, Stars } from '../components/Stars'
import useAuth from '../context/useAuth'
import useAsync from '../utils/useAsync'
import useSlots from '../utils/useSlots'
import {
  DAYS,
  asList,
  formatDate,
  formatMoney,
  formatTime,
  specialtyIcon,
  titleCase,
  toDateInputValue,
} from '../utils/format'

function SlotPicker({ doctor, onSelect, refreshKey }) {
  const [date, setDate] = useState(toDateInputValue())
  const slots = useSlots(doctor.doctorId, date, refreshKey)
  const open = slots.data || []

  return (
    <div className="booking-card">
      <h2>Book an appointment</h2>
      <p className="muted">Each appointment lasts 60 minutes.</p>

      <div className="form-field">
        <label htmlFor="bookingDate">Choose a date</label>
        <input
          id="bookingDate"
          type="date"
          min={toDateInputValue()}
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
        />
      </div>

      {slots.loading && !slots.data ? (
        <LoadingState label="Checking available times…" />
      ) : slots.error ? (
        <ErrorState message={slots.error} onRetry={slots.reload} />
      ) : open.length === 0 ? (
        <EmptyState icon="🗓️" title="No times available">
          Try another date. The doctor may be off or fully booked.
        </EmptyState>
      ) : (
        <div className="slot-grid">
          {open.map((slot) => (
            <button
              key={slot.startTime}
              type="button"
              className="slot"
              onClick={() => onSelect(slot)}
            >
              {formatTime(slot.startTime)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function DoctorProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [slot, setSlot] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const state = useAsync(async () => {
    const [doctor, hours, vacations, reviews] = await Promise.all([
      getDoctorById(id),
      getDoctorWorkingHours(id).catch(() => []),
      getDoctorVacations(id).catch(() => []),
      getDoctorReviews(id).catch(() => []),
    ])
    return {
      doctor,
      hours: asList(hours?.workingHours ?? hours),
      vacations: asList(vacations),
      reviews: asList(reviews),
    }
  }, [id])

  function handleSelect(selected) {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    setSlot(selected)
  }

  return (
    <div className="page-narrow-wide">
      <Link to="/doctors" className="back-link">← All doctors</Link>

      <AsyncView state={state} loadingLabel="Loading doctor…">
        {({ doctor, hours, vacations, reviews }) => {
          const upcomingVacations = vacations.filter(
            (v) => new Date(`${v.endDate}T23:59:59`) >= new Date()
          )

          return (
            <div className="profile-layout">
              <div className="profile-main">
                <section className="panel doctor-hero">
                  <div className="doctor-card-icon big">
                    {specialtyIcon(doctor.specialization)}
                  </div>
                  <div>
                    <span className="doctor-specialty">{doctor.specialization}</span>
                    <h1>{doctor.fullName}</h1>
                    <div className="doctor-meta">
                      <RatingSummary rating={doctor.averageRating} />
                      <strong>{formatMoney(doctor.consultationFee)} per visit</strong>
                    </div>
                  </div>
                </section>

                <section className="panel">
                  <h2>About</h2>
                  <p>{doctor.bio || 'No biography added yet.'}</p>
                </section>

                <section className="panel">
                  <h2>Working hours</h2>
                  {hours.length === 0 ? (
                    <p className="muted">This doctor has not set working hours yet.</p>
                  ) : (
                    <ul className="hours-list">
                      {[...hours]
                        .sort((a, b) => DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek))
                        .map((h, i) => (
                          <li key={`${h.dayOfWeek}-${i}`}>
                            <span>{titleCase(h.dayOfWeek)}</span>
                            <span>{formatTime(h.startTime)} – {formatTime(h.endTime)}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                  {upcomingVacations.length > 0 && (
                    <>
                      <h3>Away</h3>
                      <ul className="hours-list">
                        {upcomingVacations.map((v) => (
                          <li key={v.id ?? v.vacationId ?? v.startDate}>
                            <span>{v.reason || 'Vacation'}</span>
                            <span>
                              {v.startDate === v.endDate
                                ? formatDate(v.startDate)
                                : `${formatDate(v.startDate)} – ${formatDate(v.endDate)}`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </section>

                <section className="panel">
                  <h2>Patient reviews</h2>
                  {reviews.length === 0 ? (
                    <p className="muted">No ratings yet.</p>
                  ) : (
                    <ul className="review-list">
                      {reviews.map((review) => (
                        <li key={review.reviewId ?? review.id}>
                          <div className="review-top">
                            <Stars value={review.rating} />
                            <span className="muted">
                              {review.patientName || 'Patient'}
                              {review.createdAt ? ` · ${formatDate(review.createdAt)}` : ''}
                            </span>
                          </div>
                          {review.comment && <p>{review.comment}</p>}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              <aside className="profile-side">
                {user && user.role !== 'PATIENT' ? (
                  <div className="booking-card">
                    <h2>Book an appointment</h2>
                    <p className="muted">
                      Only patient accounts can book appointments.
                    </p>
                  </div>
                ) : (
                  <>
                    <SlotPicker doctor={doctor} onSelect={handleSelect} refreshKey={refreshKey} />
                    {!user && (
                      <p className="muted side-note">
                        You'll be asked to <Link to="/login" state={{ from: location.pathname }}>log in</Link> before booking.
                      </p>
                    )}
                  </>
                )}
              </aside>

              {slot && (
                <BookingModal
                  doctor={doctor}
                  slot={slot}
                  onClose={() => setSlot(null)}
                  onBooked={() => setRefreshKey((k) => k + 1)}
                />
              )}
            </div>
          )
        }}
      </AsyncView>
    </div>
  )
}

export default DoctorProfile
