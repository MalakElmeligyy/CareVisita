import useAuth from '../context/useAuth'
import useDoctors from './useDoctors'

// A doctor's login account and professional profile are separate records
// linked by userId, and the API has no "my profile" endpoint, so the profile
// is found in the public doctor list.
export default function useMyDoctorProfile() {
  const { user } = useAuth()
  const state = useDoctors()
  const profile = state.doctors.find((d) => d.userId === user.userId) || null
  return { ...state, profile }
}
