import { api } from './api'

export type TimetableSlot = {
  id: string
  dayOfWeek: number
  startMinute: number
  endMinute: number
  subject: string | null
  room: string | null
}

export type SlotInput = { dayOfWeek: number; startMinute: number; endMinute: number; subject?: string; room?: string }

export type ChildTimetable = { linked: boolean; classroomName: string | null; slots: TimetableSlot[] }

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function minutesToClock(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  const period = h < 12 ? 'am' : 'pm'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${m.toString().padStart(2, '0')}${period}`
}

export function getTeacherTimetable(): Promise<TimetableSlot[]> {
  return api<TimetableSlot[]>('/classroom/timetable')
}

export function createSlot(input: SlotInput): Promise<TimetableSlot> {
  return api<TimetableSlot>('/classroom/timetable', { method: 'POST', body: JSON.stringify(input) })
}

export function deleteSlot(id: string): Promise<{ deleted: true }> {
  return api<{ deleted: true }>(`/classroom/timetable/${id}`, { method: 'DELETE' })
}

export function getChildTimetable(childId: string): Promise<ChildTimetable> {
  return api<ChildTimetable>(`/children/${childId}/timetable`)
}
