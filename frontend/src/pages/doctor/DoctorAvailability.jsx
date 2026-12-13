import { useEffect, useState } from 'react'
import { addMyVacation, deleteVacation, getDoctorVacations, getDoctorWorkingHours, saveMyWorkingHours } from '../../api/doctors'
import PageHeader from '../../components/PageHeader'
import { AsyncView, ErrorState, LoadingState } from '../../components/PageState'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import useMyDoctorProfile from '../../utils/useMyDoctorProfile'
import { DAYS, asList, formatDate, titleCase, toDateInputValue } from '../../utils/format'

const hhmm = (t = '') => t.slice(0, 5)
const withSeconds = (t) => (t.length === 5 ? `${t}:00` : t)

function validateHours(rows) {
  for (const row of rows) {
    if (!row.startTime || !row.endTime) return 'Fill in a start and end time for every row.'
    if (row.startTime >= row.endTime)
      return `${titleCase(row.dayOfWeek)}: the start time must be earlier than the end time.`
  }
  for (const day of DAYS) {
    const periods = rows.filter((r) => r.dayOfWeek === day).sort((a, b) => a.startTime.localeCompare(b.startTime))
    for (let i = 1; i < periods.length; i++) {
      if (periods[i].startTime < periods[i - 1].endTime)
        return `${titleCase(day)}: working periods overlap.`
    }
  }
  return ''
}

function WorkingHours({ doctorId }) {
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getDoctorWorkingHours(doctorId)
      .then((data) => {
        const list = asList(data?.workingHours ?? data)
        setRows(list.map((h) => ({ dayOfWeek: h.dayOfWeek, startTime: hhmm(h.startTime), endTime: hhmm(h.endTime) })))
      })
      .catch((e) => setLoadError(e.message))
  }, [doctorId])

  if (loadError) return <ErrorState message={loadError} />
  if (!rows) return <LoadingState label="Loading working hours…" />

  const setRow = (index, patch) => {
    setRows((current) => current.map((r, i) => (i === index ? { ...r, ...patch } : r)))
    setError('')
  }

  async function handleSave() {
    const problem = validateHours(rows)
    if (problem) return setError(problem)
    setSaving(true)
    try {
      await saveMyWorkingHours(rows.map((r) => ({ ...r, startTime: withSeconds(r.startTime), endTime: withSeconds(r.endTime) })))
      toast.success('Working hours saved.')
    } catch (err) {
      setError(err.message) // e.g. conflict with confirmed appointments
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="panel">
      <h2>Working hours</h2>
      <p className="muted">Patients can only book inside these times. Each appointment lasts 60 minutes.</p>
      {error && <div className="form-error" role="alert">{error}</div>}

      {rows.length === 0 && <p className="muted">No working hours yet. Add a day to start receiving bookings.</p>}
      <div className="hours-editor">
        {rows.map((row, i) => (
          <div className="hours-row" key={i}>
            <select aria-label="Day" value={row.dayOfWeek} onChange={(e) => setRow(i, { dayOfWeek: e.target.value })}>
              {DAYS.map((d) => <option key={d} value={d}>{titleCase(d)}</option>)}
            </select>
            <input type="time" aria-label="Start time" value={row.startTime} onChange={(e) => setRow(i, { startTime: e.target.value })} />
            <span className="muted">to</span>
            <input type="time" aria-label="End time" value={row.endTime} onChange={(e) => setRow(i, { endTime: e.target.value })} />
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setRows(rows.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
      </div>

      <div className="panel-actions">
        <button type="button" className="btn btn-secondary" onClick={() => setRows([...rows, { dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '15:00' }])}>
          + Add working period
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save working hours'}
        </button>
      </div>
    </section>
  )
}

function Vacations({ doctorId }) {
  const toast = useToast()
  const today = toDateInputValue()
  const [form, setForm] = useState({ startDate: today, endDate: today, reason: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const state = useAsync(async () => asList(await getDoctorVacations(doctorId)), [doctorId])

  async function handleAdd(event) {
    event.preventDefault()
    if (!form.startDate || !form.endDate) return setError('Choose a start and end date.')
    if (form.startDate > form.endDate) return setError('The start date cannot be after the end date.')
    setSaving(true)
    setError('')
    try {
      await addMyVacation({ ...form, reason: form.reason.trim() })
      toast.success('Vacation added.')
      setForm({ startDate: today, endDate: today, reason: '' })
      state.reload()
    } catch (err) {
      setError(err.message) // e.g. conflicts with confirmed appointments
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(vacation) {
    try {
      await deleteVacation(vacation.id ?? vacation.vacationId)
      toast.success('Vacation removed.')
      state.reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <section className="panel">
      <h2>Vacations</h2>
      <p className="muted">Mark a day or a date range as unavailable. Days with confirmed appointments can't be blocked.</p>
      {error && <div className="form-error" role="alert">{error}</div>}

      <form className="inline-form" onSubmit={handleAdd}>
        <div className="form-field">
          <label htmlFor="vStart">From</label>
          <input id="vStart" type="date" min={today} value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value, endDate: form.endDate < e.target.value ? e.target.value : form.endDate })} />
        </div>
        <div className="form-field">
          <label htmlFor="vEnd">To</label>
          <input id="vEnd" type="date" min={form.startDate || today} value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </div>
        <div className="form-field grow">
          <label htmlFor="vReason">Reason (optional)</label>
          <input id="vReason" value={form.reason} maxLength={120} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Adding…' : 'Add vacation'}</button>
      </form>

      <AsyncView state={state} loadingLabel="Loading vacations…">
        {(vacations) =>
          vacations.length === 0 ? (
            <p className="muted">No vacations scheduled.</p>
          ) : (
            <ul className="row-list">
              {vacations.map((v) => (
                <li className="row-item" key={v.id ?? v.vacationId ?? v.startDate}>
                  <strong>{v.startDate === v.endDate ? formatDate(v.startDate) : `${formatDate(v.startDate)} – ${formatDate(v.endDate)}`}</strong>
                  <span className="muted">{v.reason || 'Vacation'}</span>
                  <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => handleDelete(v)}>Remove</button>
                </li>
              ))}
            </ul>
          )
        }
      </AsyncView>
    </section>
  )
}

function DoctorAvailability() {
  const { loading, error, profile, reload } = useMyDoctorProfile()

  return (
    <>
      <PageHeader title="Manage availability" subtitle="Set when patients can book you, and block days you're away." />
      {loading ? <LoadingState />
        : error ? <ErrorState message={error} onRetry={reload} />
        : !profile ? <ErrorState message="Your professional profile hasn't been created yet. Ask the clinic admin to set it up." />
        : (
          <div className="stack">
            <WorkingHours doctorId={profile.doctorId} />
            <Vacations doctorId={profile.doctorId} />
          </div>
        )}
    </>
  )
}

export default DoctorAvailability
