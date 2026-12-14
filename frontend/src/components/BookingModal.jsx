import { useState } from 'react'
import { Link } from 'react-router-dom'
import { bookAppointment } from '../api/appointments'
import Modal from './Modal'
import { formatDateTime, formatMoney } from '../utils/format'

const METHODS = [
  {
    value: 'CASH_ON_ARRIVAL',
    title: 'Cash on arrival',
    text: 'Pay at the clinic. Your appointment is confirmed right away.',
  },
  {
    value: 'SIMULATED_ONLINE',
    title: 'Simulated online payment',
    text: 'Pay now with a practice card. Confirmed once the payment succeeds.',
  },
]

function BookingModal({ doctor, slot, onClose, onBooked }) {
  const [method, setMethod] = useState('CASH_ON_ARRIVAL')
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' })
  const [cardError, setCardError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const online = method === 'SIMULATED_ONLINE'

  function updateCard(event) {
    const { name, value } = event.target
    setCard((current) => ({ ...current, [name]: value }))
    setCardError('')
  }

  async function handleConfirm() {
    // The payment form is a simulation: it is checked for completeness only
    // and the card details are never sent anywhere.
    if (online && Object.values(card).some((value) => !value.trim())) {
      setCardError('Fill in all the payment fields to continue.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const appointment = await bookAppointment({
        doctorId: doctor.doctorId,
        startTime: slot.startTime,
        paymentMethod: method,
        // Only the simulation outcome is sent. Card fields stay in the browser.
        simulateFailure: online && card.number.replace(/\s/g, '') === '4000000000000002',
      })
      setResult(appointment)
      if (appointment.status === 'CONFIRMED') onBooked?.()
    } catch (err) {
      setError(
        err.status === 409
          ? `${err.message} Choose another time and try again.`
          : err.message
      )
      if (err.status === 409) onBooked?.()
    } finally {
      setSubmitting(false)
    }
  }

  // ----- Result screens -----
  if (result) {
    const confirmed = result.status === 'CONFIRMED'
    const paymentFailed = result.paymentStatus === 'FAILED'

    return (
      <Modal
        title={confirmed ? 'Appointment booked' : 'Booking not confirmed'}
        onClose={onClose}
        footer={
          confirmed ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
              <Link to="/appointments" className="btn btn-primary">
                View my appointments
              </Link>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setResult(null)}
              >
                Try again
              </button>
            </>
          )
        }
      >
        <div className={confirmed ? 'result-box ok' : 'result-box bad'}>
          <div className="result-icon">{confirmed ? '✓' : '!'}</div>
          <p>
            {confirmed
              ? `Your appointment with ${doctor.fullName} is confirmed.`
              : paymentFailed
                ? 'The simulated payment failed, so the appointment was not confirmed. You can try again if the time is still free.'
                : 'The appointment is not confirmed yet.'}
          </p>
        </div>
        <dl className="detail-list">
          <div><dt>When</dt><dd>{formatDateTime(result.startTime)}</dd></div>
          <div><dt>Doctor</dt><dd>{doctor.fullName}</dd></div>
          <div><dt>Payment</dt><dd>{result.paymentStatus ? result.paymentStatus.toLowerCase() : '—'}</dd></div>
        </dl>
      </Modal>
    )
  }

  // ----- Booking form -----
  return (
    <Modal
      title="Confirm your booking"
      onClose={submitting ? () => {} : onClose}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting
              ? 'Booking…'
              : online
                ? `Pay ${formatMoney(doctor.consultationFee)} & book`
                : 'Book appointment'}
          </button>
        </>
      }
    >
      <dl className="detail-list">
        <div><dt>Doctor</dt><dd>{doctor.fullName}</dd></div>
        <div><dt>Specialty</dt><dd>{doctor.specialization}</dd></div>
        <div><dt>When</dt><dd>{formatDateTime(slot.startTime)} (60 min)</dd></div>
        <div><dt>Fee</dt><dd>{formatMoney(doctor.consultationFee)}</dd></div>
      </dl>

      {error && <div className="form-error" role="alert">{error}</div>}

      <fieldset className="method-group">
        <legend>Payment method</legend>
        {METHODS.map((option) => (
          <label
            key={option.value}
            className={method === option.value ? 'method-option selected' : 'method-option'}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={option.value}
              checked={method === option.value}
              onChange={() => setMethod(option.value)}
            />
            <span>
              <strong>{option.title}</strong>
              <small>{option.text}</small>
            </span>
          </label>
        ))}
      </fieldset>

      {online && (
        <div className="sim-card">
          <p className="sim-note">
            This is a practice payment. No real money is moved and card details are never stored or sent. Use test card 4000 0000 0000 0002 to simulate a declined payment; other card numbers simulate success.
          </p>
          <div className="form-grid">
            <div className="form-field span-2">
              <label htmlFor="card-name">Name on card</label>
              <input id="card-name" name="name" value={card.name} onChange={updateCard} autoComplete="off" />
            </div>
            <div className="form-field span-2">
              <label htmlFor="card-number">Card number</label>
              <input
                id="card-number"
                name="number"
                inputMode="numeric"
                placeholder="4242 4242 4242 4242"
                value={card.number}
                onChange={updateCard}
                autoComplete="off"
              />
            </div>
            <div className="form-field">
              <label htmlFor="card-expiry">Expiry</label>
              <input id="card-expiry" name="expiry" placeholder="MM/YY" value={card.expiry} onChange={updateCard} autoComplete="off" />
            </div>
            <div className="form-field">
              <label htmlFor="card-cvv">CVV</label>
              <input id="card-cvv" name="cvv" inputMode="numeric" placeholder="123" value={card.cvv} onChange={updateCard} autoComplete="off" />
            </div>
          </div>
          {cardError && <span className="field-error">{cardError}</span>}
        </div>
      )}
    </Modal>
  )
}

export default BookingModal
