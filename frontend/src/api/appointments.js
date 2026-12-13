
import apiRequest from './client'

export function getAvailableSlots(doctorId, date) {
  const params = new URLSearchParams({ doctorId, date })

  return apiRequest(`/appointments/available-slots?${params}`)
}

export function bookAppointment(appointmentData) {
  return apiRequest('/appointments', {
    method: 'POST',
    body: JSON.stringify(appointmentData),
  })
}

export function getMyAppointments() {
  return apiRequest('/appointments/me')
}

export function getDoctorAppointments() {
  return apiRequest('/appointments/doctor/me')
}

export function getAppointmentById(appointmentId) {
  return apiRequest(`/appointments/${appointmentId}`)
}

export function cancelAppointment(appointmentId) {
  return apiRequest(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
  })
}

export function rescheduleAppointment(appointmentId, newStartTime) {
  return apiRequest(`/appointments/${appointmentId}/reschedule`, {
    method: 'PATCH',
    body: JSON.stringify({ newStartTime }),
  })
}

export function completeAppointment(appointmentId) {
  return apiRequest(`/appointments/${appointmentId}/complete`, {
    method: 'PATCH',
  })
}

// ADMIN: view all appointments
export function getAllAppointments() {
  return apiRequest('/appointments')
}
