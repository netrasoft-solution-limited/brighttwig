import { api } from './api'

export type Payslip = {
  id: string
  periodStart: string
  periodEnd: string
  grossKobo: number
  deductionsKobo: number
  netKobo: number
  note: string | null
  paidAt: string
}

export type SchoolPayslip = Payslip & { teacherId: string; teacherName: string }

export function getMyPayslips(): Promise<Payslip[]> {
  return api<Payslip[]>('/teacher/payslips')
}

export function getSchoolPayroll(): Promise<SchoolPayslip[]> {
  return api<SchoolPayslip[]>('/schools/payroll')
}

export function recordPayslip(input: {
  teacherId: string
  periodStart: string
  periodEnd: string
  grossKobo: number
  deductionsKobo?: number
  note?: string
  paidAt: string
}): Promise<SchoolPayslip[]> {
  return api<SchoolPayslip[]>('/schools/payroll', { method: 'POST', body: JSON.stringify(input) })
}

export function censusReportUrl(): string {
  return '/api/v1/schools/compliance/census'
}
