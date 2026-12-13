import { api, ApiError } from './api'

export type ChildSummary = { id: string; name: string; class: number; streak: number; avatarUrl: string | null }

export type ParentAccount = {
  role: 'parent'
  parentName: string
  email: string
  children: ChildSummary[]
}

export type TeacherAccount = {
  role: 'teacher'
  name: string
  email: string
  classroom: { name: string; classLevel: number; code: string; coverPhotoUrl: string | null } | null
}

export type TutorAccount = {
  role: 'tutor'
  name: string
  email: string
  classroom: { name: string; classLevel: number; code: string; coverPhotoUrl: string | null } | null
}

export type SchoolAdminAccount = {
  role: 'school_admin'
  name: string
  email: string
  school: { id: string; name: string; status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'; currentPeriodEnd: string | null } | null
}

export type Account = ParentAccount | TeacherAccount | SchoolAdminAccount | TutorAccount

/** Fetches the signed-in parent's account, or null if signed out. */
export async function loadAccount(): Promise<Account | null> {
  try {
    const { account } = await api<{ account: Account }>('/auth/me')
    return account
  } catch (err) {
    if (err instanceof ApiError) return null
    throw err
  }
}

export async function signUp(input: {
  parentName: string
  email: string
  password: string
  childName: string
  childClass: number
}): Promise<Account> {
  const { account } = await api<{ account: Account }>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return account
}

export async function teacherSignUp(input: {
  name: string
  email: string
  password: string
  classroomName: string
  classLevel: number
}): Promise<Account> {
  const { account } = await api<{ account: Account }>('/auth/teacher-signup', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return account
}

export async function schoolSignUp(input: {
  schoolName: string
  adminName: string
  email: string
  password: string
}): Promise<Account> {
  const { account } = await api<{ account: Account }>('/schools/signup', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return account
}

export async function acceptTeacherInvite(input: { token: string; name: string; password: string }): Promise<Account> {
  const { account } = await api<{ account: Account }>('/schools/teacher-invite/accept', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return account
}

export async function acceptTutorInvite(input: {
  token: string
  name: string
  password: string
  classroomName: string
  classLevel: number
}): Promise<Account> {
  const { account } = await api<{ account: Account }>('/auth/tutor-invite/accept', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return account
}

export async function logIn(input: { email: string; password: string }): Promise<Account> {
  const { account } = await api<{ account: Account }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return account
}

export async function logOut(): Promise<void> {
  await api<void>('/auth/logout', { method: 'POST' })
}

/** Always succeeds, even for an unknown email, so it can't reveal who has an account. */
export async function forgotPassword(email: string): Promise<void> {
  await api<void>('/auth/password/forgot', { method: 'POST', body: JSON.stringify({ email }) })
}

export async function resetPassword(input: { email: string; code: string; password: string }): Promise<void> {
  await api<void>('/auth/password/reset', { method: 'POST', body: JSON.stringify(input) })
}
