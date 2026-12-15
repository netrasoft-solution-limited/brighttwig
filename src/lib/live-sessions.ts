import { api } from './api'

export type ChildLiveSession = {
  id: string
  scheduledAt: string
  durationMinutes: number
  roomName: string
  joinableNow: boolean
}

export type TeacherLiveSession = {
  id: string
  scheduledAt: string
  durationMinutes: number
  roomName: string
  status: 'SCHEDULED' | 'LIVE' | 'ENDED' | 'CANCELED'
}

/* ---------- Parent/kid side ---------- */

export function getLiveSessionsForChild(childId: string): Promise<ChildLiveSession[]> {
  return api<ChildLiveSession[]>(`/children/${childId}/live-sessions`)
}

export function joinLiveSession(childId: string, sessionId: string): Promise<{ roomName: string }> {
  return api<{ roomName: string }>(`/children/${childId}/live-sessions/${sessionId}/join`, { method: 'POST' })
}

/* ---------- Teacher/tutor side ---------- */

export function getTeacherLiveSessions(): Promise<TeacherLiveSession[]> {
  return api<TeacherLiveSession[]>('/classroom/live-sessions')
}

export function scheduleLiveSession(input: { scheduledAt: string; durationMinutes: number }): Promise<TeacherLiveSession> {
  return api<TeacherLiveSession>('/classroom/live-sessions', { method: 'POST', body: JSON.stringify(input) })
}

export function cancelLiveSession(sessionId: string): Promise<TeacherLiveSession> {
  return api<TeacherLiveSession>(`/classroom/live-sessions/${sessionId}/cancel`, { method: 'PATCH' })
}
