import { useMemo } from 'react'
import { getDoctors } from '../api/doctors'
import { asList } from './format'
import useAsync from './useAsync'

// Loads every doctor profile once and exposes a lookup by doctorId.
// Appointments only carry a doctorId, so screens use this to show names.
export default function useDoctors() {
  const state = useAsync(async () => asList(await getDoctors()), [])
  const byId = useMemo(() => {
    const map = {}
    for (const doctor of state.data || []) map[doctor.doctorId] = doctor
    return map
  }, [state.data])
  return { ...state, doctors: state.data || [], byId }
}
