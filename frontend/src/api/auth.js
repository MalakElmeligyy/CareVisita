
import apiRequest from './client'

export function registerPatient(patientData) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(patientData),
  })
}

export async function loginUser(credentials) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })

  if (data?.token) {
    localStorage.setItem('token', data.token)
  }

  return data
}

export function getCurrentUser() {
  return apiRequest('/users/me')
}

export function logoutUser() {
  localStorage.removeItem('token')
}
