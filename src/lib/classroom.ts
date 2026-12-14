import { api } from './api'

export type RosterChild = {
  id: string
  name: string
  avatarUrl: string | null
  streak: number
  lessonsMastered: number
  lessonsTotal: number
  needsSupport: boolean
}

export type Roster = {
  name: string
  classLevel: number
  code: string
  coverPhotoUrl: string | null
  roster: RosterChild[]
}

export function getRoster(): Promise<Roster> {
  return api<Roster>('/classroom/roster')
}

export function joinClassroom(childId: string, code: string): Promise<{ classroomName: string }> {
  return api<{ classroomName: string }>(`/children/${childId}/classroom/join`, {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
}

export type AvailableTutor = { classroomId: string; tutorName: string; title: string | null; bio: string | null; enrolledCount: number }

export function getAvailableTutors(classLevel: number): Promise<AvailableTutor[]> {
  return api<AvailableTutor[]>(`/classroom/tutors?classLevel=${classLevel}`)
}

export function joinTutorClassroom(childId: string, classroomId: string): Promise<{ classroomName: string }> {
  return api<{ classroomName: string }>(`/children/${childId}/classroom/join-tutor`, {
    method: 'POST',
    body: JSON.stringify({ classroomId }),
  })
}
