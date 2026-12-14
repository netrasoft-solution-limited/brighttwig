import { api } from './api'

export type SchoolInsights = {
  classroomCount: number
  enrolledChildren: number
  attendanceRate: number | null
  overdueLoans: number
  averageGrade: number | null
  totalRevenueKobo: number
  totalPayrollKobo: number
}

export function getSchoolInsights(): Promise<SchoolInsights> {
  return api<SchoolInsights>('/schools/insights')
}
