import { api } from './api'

export type Assessment = {
  id: string
  title: string
  subject: string
  maxScore: number
  date: string
  gradedCount: number
}

export type GradeRosterEntry = {
  id: string
  name: string
  avatarUrl: string | null
  score: number | null
  comment: string | null
}

export type ReportCard = {
  childName: string
  classroomName: string | null
  overallPercent: number | null
  subjects: { subject: string; assessmentCount: number; averagePercent: number }[]
  assessments: { id: string; title: string; subject: string; date: string; score: number; maxScore: number; comment: string | null }[]
}

export function createAssessment(input: { title: string; subject: string; maxScore: number; date: string }): Promise<Assessment> {
  return api<Assessment>('/classroom/assessments', { method: 'POST', body: JSON.stringify(input) })
}

export function getAssessments(): Promise<Assessment[]> {
  return api<Assessment[]>('/classroom/assessments')
}

export function getGrades(assessmentId: string): Promise<GradeRosterEntry[]> {
  return api<GradeRosterEntry[]>(`/classroom/assessments/${assessmentId}/grades`)
}

export function recordGrades(
  assessmentId: string,
  entries: { childId: string; score: number; comment?: string }[],
): Promise<GradeRosterEntry[]> {
  return api<GradeRosterEntry[]>(`/classroom/assessments/${assessmentId}/grades`, {
    method: 'POST',
    body: JSON.stringify({ entries }),
  })
}

export function getReportCard(childId: string): Promise<ReportCard> {
  return api<ReportCard>(`/children/${childId}/report-card`)
}

/** The relative API path for the downloadable PDF — used directly as a link's href, not fetched here. */
export function reportCardPdfUrl(childId: string): string {
  return `/api/v1/children/${childId}/report-card/pdf`
}
