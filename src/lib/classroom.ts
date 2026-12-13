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
