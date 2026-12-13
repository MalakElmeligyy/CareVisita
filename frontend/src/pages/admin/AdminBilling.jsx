import { useState } from 'react'
import { getAllBillingRecords, recordCashPayment } from '../../api/billing'
import ConfirmDialog from '../../components/ConfirmDialog'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import StatusBadge from '../../components/StatusBadge'
import useToast from '../../context/useToast'
import useAsync from '../../utils/useAsync'
import { asList, formatDateTime, formatMoney, paymentMethodLabel } from '../../utils/format'

// The contract doesn't describe the /admin/billing response in detail, so
// each record is treated as a payment record (paymentId, method, status…).
const methodOf = (r) => r.method ?? r.paymentMethod
const idOf = (r) => r.paymentId ?? r.id

function AdminBilling() {
  const toast = useToast()
  const [filter, setFilter] = useState('ALL')
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const state = useAsync(async () => asList(await getAllBillingRecords()), [])

  async function handleRecord() {
    setBusy(true)
    try {
      await recordCashPayment(idOf(target))
      toast.success('Cash payment recorded as paid.')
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
      <PageHeader title="Billing" subtitle="Payment records. Record cash payments once the patient has paid at the clinic." />
      <div className="toolbar">
        <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['ALL', 'PENDING', 'PAID', 'FAILED', 'REFUNDED', 'CANCELLED'].map((s) => (
            <option key={s} value={s}>{s === 'ALL' ? 'All statuses' : s.charAt(0) + s.slice(1).toLowerCase()}</option>
          ))}
        </select>
      </div>

      <AsyncView state={state} loadingLabel="Loading billing records…">
        {(records) => {
          const rows = records.filter((r) => filter === 'ALL' || r.status === filter)
          return rows.length === 0 ? <EmptyState icon="🧾" title="No billing records">Nothing matches this filter.</EmptyState> : (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Payment</th><th>Appointment</th><th>Method</th><th>Amount</th><th>Status</th><th>Paid</th><th></th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={idOf(r)}>
                      <td>#{idOf(r)}</td>
                      <td>#{r.appointmentId}</td>
                      <td>{paymentMethodLabel(methodOf(r))}</td>
                      <td>{formatMoney(r.amount)}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>{r.paidAt ? formatDateTime(r.paidAt) : '—'}</td>
                      <td className="cell-actions">
                        {methodOf(r) === 'CASH_ON_ARRIVAL' && r.status === 'PENDING' && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => setTarget(r)}>Record cash</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }}
      </AsyncView>

      {target && (
        <ConfirmDialog title="Record cash payment?" confirmLabel="Yes, mark as paid" cancelLabel="Not yet" busy={busy} onConfirm={handleRecord} onCancel={() => setTarget(null)}>
          <p>Payment #{idOf(target)} for {formatMoney(target.amount)} will be marked as paid. This can't be undone.</p>
        </ConfirmDialog>
      )}
    </>
  )
}

export default AdminBilling
