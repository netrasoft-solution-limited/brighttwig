import { api } from './api'
import type { TimetableSlot } from './timetable'

export type SchoolClassroom = {
  id: string
  name: string
  classLevel: number
  teacherName: string | null
  teacherEmail: string | null
  childCount: number
}

export type SchoolOverview = {
  id: string
  name: string
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'
  pricingModel: 'FLAT_SEAT_LIMIT' | 'PER_CHILD'
  seatLimit: number | null
  flatPriceKobo: number | null
  pricePerChildKobo: number | null
  billingPeriod: 'MONTHLY' | 'TERMLY' | 'ANNUAL'
  currentPeriodEnd: string | null
  classrooms: SchoolClassroom[]
}

export type EnrolledChild = { id: string; name: string; familyCode: string | null; claimed: boolean }

export type BillingStatus = {
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'
  currentPeriodEnd: string | null
  manualOverride: boolean
  payments: {
    id: string
    reference: string
    amountKobo: number
    status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED'
    paidAt: string | null
    refundedAmountKobo: number | null
  }[]
}

export function getSchoolOverview(): Promise<SchoolOverview> {
  return api<SchoolOverview>('/schools/me')
}

export function createClassroom(input: { name: string; classLevel: number }): Promise<SchoolClassroom> {
  return api<SchoolClassroom>('/schools/classrooms', { method: 'POST', body: JSON.stringify(input) })
}

export function inviteTeacher(classroomId: string, email: string): Promise<{ invited: true }> {
  return api(`/schools/classrooms/${classroomId}/invite-teacher`, { method: 'POST', body: JSON.stringify({ email }) })
}

export function enrollChildren(classroomId: string, names: string[]): Promise<{ children: { name: string; familyCode: string }[] }> {
  return api(`/schools/classrooms/${classroomId}/children`, { method: 'POST', body: JSON.stringify({ names }) })
}

export function getClassroomRoster(classroomId: string): Promise<EnrolledChild[]> {
  return api<EnrolledChild[]>(`/schools/classrooms/${classroomId}/children`)
}

export function getClassroomTimetable(classroomId: string): Promise<TimetableSlot[]> {
  return api<TimetableSlot[]>(`/schools/classrooms/${classroomId}/timetable`)
}

export function startCheckout(): Promise<{ authorizationUrl: string; reference: string }> {
  return api('/schools/billing/checkout', { method: 'POST' })
}

export function verifyPayment(reference: string): Promise<{ reference: string; status: string; amountKobo: number }> {
  return api('/schools/billing/verify', { method: 'POST', body: JSON.stringify({ reference }) })
}

export function getBillingStatus(): Promise<BillingStatus> {
  return api<BillingStatus>('/schools/billing/status')
}
