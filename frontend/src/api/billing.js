
import apiRequest from './client'

// Patient: View personal invoices
export function getMyInvoices() {
  return apiRequest('/invoices/me')
}

// Patient/Admin: View a specific invoice
export function getInvoiceById(invoiceId) {
  return apiRequest(`/invoices/${invoiceId}`)
}

// Patient: View personal payment history
export function getMyPayments() {
  return apiRequest('/payments/me')
}

// Patient/Admin: View payment details
export function getPaymentById(paymentId) {
  return apiRequest(`/payments/${paymentId}`)
}

// Admin: View all billing records
export function getAllBillingRecords() {
  return apiRequest('/admin/billing')
}

// Admin: Record a cash payment as received
export function recordCashPayment(paymentId) {
  return apiRequest(`/payments/${paymentId}/record-cash`, {
    method: 'PATCH',
    body: JSON.stringify({}),
  })
}
