import { api } from './api'

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE'

export type AttendanceRosterEntry = {
  id: string
  name: string
  avatarUrl: string | null
  status: AttendanceStatus | null
}

export function getAttendance(date: string): Promise<AttendanceRosterEntry[]> {
  return api<AttendanceRosterEntry[]>(`/classroom/attendance?date=${encodeURIComponent(date)}`)
}

export function markAttendance(date: string, entries: { childId: string; status: AttendanceStatus }[]): Promise<AttendanceRosterEntry[]> {
  return api<AttendanceRosterEntry[]>('/classroom/attendance', { method: 'POST', body: JSON.stringify({ date, entries }) })
}

/** "YYYY-MM-DD" for today, in UTC — matches how the backend parses the date (see backend/src/attendance/attendance.service.ts). */
export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10)
}
