import { getAvailableSlots } from '../api/appointments'
import { asList } from './format'
import useAsync from './useAsync'

// Open (bookable, not in the past) slots for one doctor on one date.
export default function useSlots(doctorId, date, refreshKey = 0) {
  return useAsync(async () => {
    const slots = asList(await getAvailableSlots(doctorId, date))
    const now = Date.now()
    return slots.filter((s) => s.available && new Date(s.startTime).getTime() > now)
  }, [doctorId, date, refreshKey])
}
