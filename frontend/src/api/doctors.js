
import apiRequest from './client'

export function getDoctors(params = {}) {
  const query = new URLSearchParams(params).toString()

  return apiRequest(`/doctors${query ? `?${query}` : ''}`)
}

export function getDoctorById(doctorId) {
  return apiRequest(`/doctors/${doctorId}`)
}

export function getSpecializations() {
  return apiRequest('/specializations')
}

export function getDoctorWorkingHours(doctorId) {
  return apiRequest(`/doctors/${doctorId}/working-hours`)
}

export function getDoctorVacations(doctorId) {
  return apiRequest(`/doctors/${doctorId}/vacations`)
}

export function getDoctorReviews(doctorId) {
  return apiRequest(`/doctors/${doctorId}/reviews`)
}

// ---------- Admin: doctor profiles ----------
export function createDoctorProfile(data) {
  return apiRequest('/doctors', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateDoctorProfile(doctorId, data) {
  return apiRequest(`/doctors/${doctorId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// ---------- Admin: specializations ----------
export function createSpecialization(data) {
  return apiRequest('/specializations', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateSpecialization(id, data) {
  return apiRequest(`/specializations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteSpecialization(id) {
  return apiRequest(`/specializations/${id}`, { method: 'DELETE' })
}

// ---------- Doctor: own schedule ----------
export function saveMyWorkingHours(workingHours) {
  return apiRequest('/doctors/me/working-hours', {
    method: 'PUT',
    body: JSON.stringify({ workingHours }),
  })
}

export function addMyVacation(data) {
  return apiRequest('/doctors/me/vacations', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function deleteVacation(vacationId) {
  return apiRequest(`/vacations/${vacationId}`, { method: 'DELETE' })
}
