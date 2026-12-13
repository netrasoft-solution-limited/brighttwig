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
  attendance: { present: number; absent: number; late: number }
}

export function getLessons(childId: string): Promise<Lesson[]> {
  return api<Lesson[]>(`/children/${childId}/lessons`)
}

export function getWeeklyReport(childId: string): Promise<WeeklyReport> {
  return api<WeeklyReport>(`/children/${childId}/reports/weekly`)
}

export function completeLesson(childId: string, lessonId: string, mastered: boolean): Promise<{ streak: number }> {
  return api<{ streak: number }>(`/children/${childId}/lessons/${lessonId}/complete`, {
    method: 'POST',
    body: JSON.stringify({ mastered }),
  })
}
