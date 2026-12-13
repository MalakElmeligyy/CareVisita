import { useMemo, useState } from 'react'
import { getAllAppointments } from '../../api/appointments'
import { getAllUsers } from '../../api/users'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import StatusBadge from '../../components/StatusBadge'
import useAsync from '../../utils/useAsync'
import useDoctors from '../../utils/useDoctors'
import { asList, formatDateTime } from '../../utils/format'

const STATUSES = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']

function AdminAppointments() {
  const [status, setStatus] = useState('ALL')
  const { byId } = useDoctors()
  const state = useAsync(async () => {
    const [appointments, users] = await Promise.all([getAllAppointments(), getAllUsers().catch(() => [])])
    const names = {}
    for (const u of asList(users)) names[u.userId] = u.fullName
    return { appointments: asList(appointments), names }
  }, [])

  const rowsFor = useMemo(() => (data) =>
    data.appointments
      .filter((a) => status === 'ALL' || a.status === status)
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime)), [status])

  return (
    <>
      <PageHeader title="Appointments" subtitle="Every appointment in the clinic." />
      <div className="toolbar">
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All statuses' : s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
        </select>
      </div>
      <AsyncView state={state} loadingLabel="Loading appointments…">
        {(data) => {
          const rows = rowsFor(data)
          return rows.length === 0 ? <EmptyState icon="📅" title="No appointments">Nothing matches this filter.</EmptyState> : (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Starts</th><th>Status</th></tr></thead>
                <tbody>
                  {rows.map((a) => (
                    <tr key={a.appointmentId}>
                      <td>#{a.appointmentId}</td>
                      <td>{data.names[a.patientId] || `Patient #${a.patientId}`}</td>
                      <td>{byId[a.doctorId]?.fullName || `Doctor #${a.doctorId}`}</td>
                      <td>{formatDateTime(a.startTime)}</td>
                      <td><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }}
      </AsyncView>
    </>
  )
}

export default AdminAppointments
