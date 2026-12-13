import { api } from './api'

export type TeacherProfile = {
  id: string
  name: string
  email: string
  phone: string | null
  title: string | null
  bio: string | null
  staffSince: string | null
}

export type StaffMember = TeacherProfile & { classroomName: string }

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'DECLINED'

export type LeaveRequest = {
  id: string
  teacherId: string
  startDate: string
  endDate: string
  reason: string | null
  status: LeaveStatus
  createdAt: string
  decidedAt: string | null
}

export type SchoolLeaveRequest = {
  id: string
  teacherName: string
  startDate: string
  endDate: string
  reason: string | null
  status: LeaveStatus
  createdAt: string
}

// --- Teacher's own ---

export function getMyProfile(): Promise<TeacherProfile> {
  return api<TeacherProfile>('/teacher/profile')
}

export function updateMyProfile(input: { phone?: string; bio?: string }): Promise<TeacherProfile> {
  return api<TeacherProfile>('/teacher/profile', { method: 'PATCH', body: JSON.stringify(input) })
}

export function getMyLeave(): Promise<LeaveRequest[]> {
  return api<LeaveRequest[]>('/teacher/leave')
}

export function requestLeave(input: { startDate: string; endDate: string; reason?: string }): Promise<LeaveRequest> {
  return api<LeaveRequest>('/teacher/leave', { method: 'POST', body: JSON.stringify(input) })
}

// --- School admin ---

export function getSchoolStaff(): Promise<StaffMember[]> {
  return api<StaffMember[]>('/schools/staff')
}

export function setStaffTitle(teacherId: string, title: string): Promise<TeacherProfile> {
  return api<TeacherProfile>(`/schools/staff/${teacherId}/title`, { method: 'PATCH', body: JSON.stringify({ title }) })
}

export function getSchoolLeave(): Promise<SchoolLeaveRequest[]> {
  return api<SchoolLeaveRequest[]>('/schools/leave')
}

export function approveLeave(leaveId: string): Promise<SchoolLeaveRequest> {
  return api(`/schools/leave/${leaveId}/approve`, { method: 'POST' })
}

export function declineLeave(leaveId: string): Promise<SchoolLeaveRequest> {
  return api(`/schools/leave/${leaveId}/decline`, { method: 'POST' })
}
