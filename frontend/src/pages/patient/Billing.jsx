import { useState } from 'react'
import { getMyInvoices, getMyPayments } from '../../api/billing'
import PageHeader from '../../components/PageHeader'
import { AsyncView, EmptyState } from '../../components/PageState'
import StatusBadge from '../../components/StatusBadge'
import useAsync from '../../utils/useAsync'
import useDoctors from '../../utils/useDoctors'
import { asList, formatDate, formatDateTime, formatMoney, paymentMethodLabel } from '../../utils/format'

function Billing() {
  const [tab, setTab] = useState('invoices')
  const { byId } = useDoctors()
  const state = useAsync(async () => {
    const [invoices, payments] = await Promise.all([getMyInvoices(), getMyPayments()])
    return { invoices: asList(invoices), payments: asList(payments) }
  }, [])

  return (
    <>
      <PageHeader title="Billing" subtitle="Your invoices and payment history." />

      <AsyncView state={state} loadingLabel="Loading billing…">
        {({ invoices, payments }) => (
          <>
            <div className="tabs" role="tablist">
              <button role="tab" aria-selected={tab === 'invoices'} className={tab === 'invoices' ? 'tab active' : 'tab'} onClick={() => setTab('invoices')}>
                Invoices ({invoices.length})
              </button>
              <button role="tab" aria-selected={tab === 'payments'} className={tab === 'payments' ? 'tab active' : 'tab'} onClick={() => setTab('payments')}>
                Payments ({payments.length})
              </button>
            </div>

            {tab === 'invoices' ? (
              invoices.length === 0 ? (
                <EmptyState icon="🧾" title="No invoices yet">An invoice is created for every appointment you book.</EmptyState>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>Invoice</th><th>Doctor</th><th>Appointment</th><th>Amount</th><th>Status</th><th>Issued</th></tr>
                    </thead>
                    <tbody>
                      {invoices.map((i) => (
                        <tr key={i.invoiceId}>
                          <td>#{i.invoiceId}</td>
                          <td>{byId[i.doctorId]?.fullName || `Doctor #${i.doctorId}`}</td>
                          <td>#{i.appointmentId}</td>
                          <td>{formatMoney(i.amount)}</td>
                          <td><StatusBadge status={i.status} /></td>
                          <td>{formatDate(i.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : payments.length === 0 ? (
              <EmptyState icon="💳" title="No payments yet">Payments for your bookings appear here.</EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Payment</th><th>Appointment</th><th>Method</th><th>Amount</th><th>Status</th><th>Paid</th><th>Refunded</th></tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.paymentId}>
                        <td>#{p.paymentId}</td>
                        <td>#{p.appointmentId}</td>
                        <td>{paymentMethodLabel(p.method ?? p.paymentMethod)}</td>
                        <td>{formatMoney(p.amount)}</td>
                        <td><StatusBadge status={p.status} /></td>
                        <td>{p.paidAt ? formatDateTime(p.paidAt) : '—'}</td>
                        <td>{p.refundedAt ? formatDateTime(p.refundedAt) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </AsyncView>
    </>
  )
}

export default Billing
