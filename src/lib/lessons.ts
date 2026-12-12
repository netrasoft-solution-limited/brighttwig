import { api } from './api'

export type Lesson = {
  id: string
  subject: string
  title: string
  minutes: number
  prompt: string
  hint: string
  completed: boolean
  mastered: boolean
  completedAt: string | null
}

export type WeeklyReport = {
  weekStart: string
  streak: number
  totalMinutes: number
  completed: { id: string; title: string; subject: string; minutes: number; mastered: boolean; completedAt: string }[]
  toReview: { id: string; title: string; subject: string }[]
}

export function getLessons(): Promise<Lesson[]> {
  return api<Lesson[]>('/lessons/me')
}

export function getWeeklyReport(): Promise<WeeklyReport> {
  return api<WeeklyReport>('/reports/weekly')
}

export function completeLesson(id: string, mastered: boolean): Promise<{ streak: number }> {
  return api<{ streak: number }>(`/lessons/${id}/complete`, {
    method: 'POST',
    body: JSON.stringify({ mastered }),
  })
}
