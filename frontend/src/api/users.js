import apiRequest from './client'

// ADMIN
export function getAllUsers() {
  return apiRequest('/users')
}

export function getUserById(userId) {
  return apiRequest(`/users/${userId}`)
}

export function updateUser(userId, data) {
  return apiRequest(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function setUserStatus(userId, active) {
  return apiRequest(`/users/${userId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  })
}

export function createDoctorAccount(data) {
  return apiRequest('/users/doctors', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function resetUserPassword(userId, newPassword) {
  return apiRequest(`/users/${userId}/password`, {
    method: 'PATCH',
    body: JSON.stringify({ newPassword }),
  })
}
