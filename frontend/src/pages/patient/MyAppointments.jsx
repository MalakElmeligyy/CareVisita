import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelAppointment, getMyAppointments, rescheduleAppointment } from '../../api/appointments'
import { getMyPayments } from '../../api/billing'
import { getMyReviews } from '../../api/reviews'
import ConfirmDialog from '../../components/ConfirmDialog'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState, ErrorState, LoadingState } from '../../components/PageState'
import ReviewModal from '../../components/ReviewModal'
import StatusBadge from '../../components/StatusBadge'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import useDoctors from '../../utils/useDoctors'
import useSlots from '../../utils/useSlots'
import {
  HOURS_BEFORE_CHANGE,
  asList,
  canChangeAppointment,
  formatDateTime,
  formatTime,
  paymentMethodLabel,
  toDateInputValue,
} from '../../utils/format'

function RescheduleModal({ appointment, doctor, onClose, onDone }) {
  const toast = useToast()
  const [date, setDate] = useState(toDateInputValue())
  const slots = useSlots(appointment.doctorId, date)
  const [chosen, setChosen] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const open = slots.data || []

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await rescheduleAppointment(appointment.appointmentId, chosen.startTime)
      toast.success('Appointment rescheduled.')
      onDone()
    } catch (err) {
      setError(err.message)
      setConfirming(false)
      setBusy(false)
    }
  }

  if (confirming) {
    return (
      <ConfirmDialog
        title="Confirm rescheduling"
        confirmLabel="Yes, reschedule"
        busy={busy}
        onConfirm={confirm}
        onCancel={() => setConfirming(false)}
      >
        <dl className="detail-list">
          <div><dt>Doctor</dt><dd>{doctor?.fullName || `Doctor #${appointment.doctorId}`}</dd></div>
          <div><dt>Original time</dt><dd>{formatDateTime(appointment.startTime)}</dd></div>
          <div><dt>New time</dt><dd><strong>{formatDateTime(chosen.startTime)}</strong></dd></div>
        </dl>
        <p className="muted">Your existing invoice and payment stay the same.</p>
      </ConfirmDialog>
    )
  }

  return (
    <Modal
      title="Reschedule appointment"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={!chosen} onClick={() => setConfirming(true)}>
            Continue
          </button>
        </>
      }
    >
      <p className="muted">
        Currently {formatDateTime(appointment.startTime)} with {doctor?.fullName || `doctor #${appointment.doctorId}`}.
      </p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-field">
        <label htmlFor="rescheduleDate">New date</label>
        <input id="rescheduleDate" type="date" min={toDateInputValue()} value={date}
          onChange={(e) => { if (e.target.value) { setDate(e.target.value); setChosen(null) } }} />
      </div>
      {slots.loading && !slots.data ? <LoadingState label="Checking available times…" />
        : slots.error ? <ErrorState message={slots.error} />
        : open.length === 0 ? <p className="muted">No times available on this date.</p>
        : (
          <div className="slot-grid">
            {open.map((s) => (
              <button key={s.startTime} type="button"
                className={chosen?.startTime === s.startTime ? 'slot selected' : 'slot'}
                onClick={() => setChosen(s)}>
                {formatTime(s.startTime)}
              </button>
            ))}
          </div>
        )}
    </Modal>
  )
}

function MyAppointments() {
  const toast = useToast()
  const { byId } = useDoctors()
  const [tab, setTab] = useState('upcoming')
  const [cancelling, setCancelling] = useState(null)
  const [cancelBusy, setCancelBusy] = useState(false)
  const [rescheduling, setRescheduling] = useState(null)
  const [reviewing, setReviewing] = useState(null)

  const state = useAsync(async () => {
    const [appointments, payments, reviews] = await Promise.all([
      getMyAppointments(),
      getMyPayments().catch(() => []),
      getMyReviews().catch(() => []),
    ])
    const paymentByAppt = {}
    for (const p of asList(payments)) paymentByAppt[p.appointmentId] = p
    const reviewedIds = new Set(asList(reviews).map((r) => r.appointmentId))
    return { appointments: asList(appointments), paymentByAppt, reviewedIds }
  }, [])

  async function handleCancel() {
    setCancelBusy(true)
    try {
      const result = await cancelAppointment(cancelling.appointmentId)
      const refunded = result?.paymentStatus === 'REFUNDED'
      toast.success(refunded ? 'Appointment cancelled. Your payment was refunded in full.' : 'Appointment cancelled.')
      setCancelling(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
      setCancelling(null)
    } finally {
      setCancelBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="My Appointments"
        subtitle="View, reschedule or cancel your bookings."
        action={<Link to="/doctors" className="btn btn-primary">+ Book an Appointment</Link>}
      />

      <AsyncView state={state} loadingLabel="Loading your appointments…">
        {({ appointments, paymentByAppt, reviewedIds }) => {
          const now = new Date()
          const upcoming = appointments
            .filter((a) => ['PENDING', 'CONFIRMED'].includes(a.status) && new Date(a.endTime) > now)
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
          const previous = appointments
            .filter((a) => !upcoming.includes(a))
            .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
          const list = tab === 'upcoming' ? upcoming : previous

          return (
            <>
              <div className="tabs" role="tablist">
                {[['upcoming', `Upcoming (${upcoming.length})`], ['previous', `Previous (${previous.length})`]].map(([key, label]) => (
                  <button key={key} role="tab" aria-selected={tab === key}
                    className={tab === key ? 'tab active' : 'tab'} onClick={() => setTab(key)}>
                    {label}
                  </button>
                ))}
              </div>

              {list.length === 0 ? (
                <EmptyState icon="📅" title={tab === 'upcoming' ? 'No upcoming appointments' : 'No previous appointments'}>
                  {tab === 'upcoming' ? 'Book a doctor to see your visits here.' : 'Completed and cancelled visits appear here.'}
                </EmptyState>
              ) : (
                <ul className="card-list">
                  {list.map((a) => {
                    const doctor = byId[a.doctorId]
                    const payment = paymentByAppt[a.appointmentId]
                    const changeable = canChangeAppointment(a)
                    const canReview = a.status === 'COMPLETED' && !reviewedIds.has(a.appointmentId)

                    return (
                      <li key={a.appointmentId} className="appt-card">
                        <div className="appt-main">
                          <h3>{doctor?.fullName || `Doctor #${a.doctorId}`}</h3>
                          <p className="muted">{doctor?.specialization}</p>
                          <p className="appt-time">{formatDateTime(a.startTime)} · 60 min</p>
                        </div>
                        <div className="appt-status">
                          <StatusBadge status={a.status} />
                          {payment && (
                            <span className="muted">
                              {paymentMethodLabel(payment.method ?? payment.paymentMethod)} · <StatusBadge status={payment.status} />
                            </span>
                          )}
                        </div>
                        <div className="appt-actions">
                          {['PENDING', 'CONFIRMED'].includes(a.status) && new Date(a.endTime) > now && (
                            changeable ? (
                              <>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRescheduling(a)}>Reschedule</button>
                                <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setCancelling(a)}>Cancel</button>
                              </>
                            ) : (
                              <span className="muted small">
                                Changes close {HOURS_BEFORE_CHANGE} hours before the start.
                              </span>
                            )
                          )}
                          {canReview && (
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => setReviewing(a)}>
                              Write a review
                            </button>
                          )}
                          {a.status === 'COMPLETED' && !canReview && (
                            <span className="muted small">Reviewed</span>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </>
          )
        }}
      </AsyncView>

      {cancelling && (
        <ConfirmDialog
          title="Cancel this appointment?"
          confirmLabel="Yes, cancel appointment"
          danger
          busy={cancelBusy}
          onConfirm={handleCancel}
          onCancel={() => setCancelling(null)}
        >
          <p>
            {byId[cancelling.doctorId]?.fullName || `Doctor #${cancelling.doctorId}`} on{' '}
            <strong>{formatDateTime(cancelling.startTime)}</strong>.
          </p>
          <p className="muted">
            If you paid online, you'll get a full refund. Cash on arrival bookings have nothing to refund.
          </p>
        </ConfirmDialog>
      )}

      {rescheduling && (
        <RescheduleModal
          appointment={rescheduling}
          doctor={byId[rescheduling.doctorId]}
          onClose={() => setRescheduling(null)}
          onDone={() => { setRescheduling(null); state.reload() }}
        />
      )}

      {reviewing && (
        <ReviewModal
          appointmentId={reviewing.appointmentId}
          doctorId={reviewing.doctorId}
          doctorName={byId[reviewing.doctorId]?.fullName}
          onClose={() => setReviewing(null)}
          onSaved={() => { setReviewing(null); state.reload() }}
        />
      )}
    </>
  )
}

export default MyAppointments
