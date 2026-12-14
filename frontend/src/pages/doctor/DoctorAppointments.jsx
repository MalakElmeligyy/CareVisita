import { useState } from 'react'
import { completeAppointment, getDoctorAppointments } from '../../api/appointments'
import ConfirmDialog from '../../components/ConfirmDialog'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import StatusBadge from '../../components/StatusBadge'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import { asList, formatDateTime, hasEnded } from '../../utils/format'

const FILTERS = [
  ['ALL', 'All'],
  ['CONFIRMED', 'Confirmed'],
  ['COMPLETED', 'Completed'],
  ['CANCELLED', 'Cancelled'],
]

function DoctorAppointments() {
  const toast = useToast()
  const [filter, setFilter] = useState('ALL')
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const state = useAsync(async () => asList(await getDoctorAppointments()), [])

  async function handleComplete() {
    setBusy(true)
    try {
      await completeAppointment(target.appointmentId)
      toast.success('Appointment marked as completed.')
      setTarget(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
      setTarget(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Appointments" subtitle="Appointments assigned to you. You can complete a visit once its end time has passed." />

      <AsyncView state={state} loadingLabel="Loading appointments…">
        {(appointments) => {
          const rows = appointments
            .filter((a) => filter === 'ALL' || a.status === filter)
            .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))

          return (
            <>
              <div className="tabs" role="tablist">
                {FILTERS.map(([key, label]) => (
                  <button key={key} role="tab" aria-selected={filter === key}
                    className={filter === key ? 'tab active' : 'tab'} onClick={() => setFilter(key)}>
                    {label}
                  </button>
                ))}
              </div>

              {rows.length === 0 ? (
                <EmptyState icon="📅" title="No appointments">Nothing matches this filter.</EmptyState>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Patient</th><th>Starts</th><th>Ends</th><th>Status</th><th></th></tr></thead>
                    <tbody>
                      {rows.map((a) => {
                        const ready = a.status === 'CONFIRMED' && hasEnded(a)
                        return (
                          <tr key={a.appointmentId}>
                            <td>Patient #{a.patientId}</td>
                            <td>{formatDateTime(a.startTime)}</td>
                            <td>{formatDateTime(a.endTime)}</td>
                            <td><StatusBadge status={a.status} /></td>
                            <td className="cell-actions">
                              {ready ? (
                                <button type="button" className="btn btn-primary btn-sm" onClick={() => setTarget(a)}>Mark completed</button>
                              ) : a.status === 'CONFIRMED' ? (
                                <span className="muted small">Available after it ends</span>
                              ) : null}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )
        }}
      </AsyncView>

      {target && (
        <ConfirmDialog
          title="Mark as completed?"
          confirmLabel="Yes, mark completed"
          cancelLabel="Not yet"
          busy={busy}
          onConfirm={handleComplete}
          onCancel={() => setTarget(null)}
        >
          <p>Patient #{target.patientId}, {formatDateTime(target.startTime)}. The patient will then be able to review the visit.</p>
        </ConfirmDialog>
      )}
    </>
  )
}

export default DoctorAppointments
