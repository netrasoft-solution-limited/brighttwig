import React, { useEffect, useState } from 'react'

import LandingPage from '../uzPeXPb9EmYeMJ1GCvUWux.screen'
import SignUp, { type SignUpValues } from '../iLk8TBiCCthbFoRepvejnN.screen'
import LogIn, { type LogInValues } from '../txTgE53PNAheqhCLAGJJ5f.screen'
import Dashboard from '../gbvo3Zdnjw8ooqcraDBbhb.screen'
import Classes from '../classes'
import KidMode from '../kid-mode'
import ParentSettings from '../parent-settings'
import WeeklyReport from '../weekly-report'
import AddChild from '../add-child'
import TeacherDashboard from '../teacher-dashboard'
import Messages from '../messages'
import TeacherMessages from '../teacher-messages'
import SchoolSignUp, { type SchoolSignUpValues } from '../school-signup'
import SchoolDashboard from '../school-dashboard'
import TeacherInviteAccept, { type AcceptInviteValues } from '../teacher-invite-accept'
import TutorInviteAccept, { type AcceptTutorInviteValues } from '../tutor-invite-accept'
import TeacherAttendance from '../teacher-attendance'
import TeacherGrading from '../teacher-grading'
import ReportCard from '../report-card'
import TeacherTimetable from '../teacher-timetable'
import TeacherStaff from '../teacher-staff'
import TeacherLibrary from '../teacher-library'
import { getRoster } from '../lib/classroom'
import {
  acceptTeacherInvite,
  acceptTutorInvite,
  loadAccount,
  logIn,
  logOut,
  schoolSignUp,
  signUp,
  type Account,
  type ChildSummary,
} from '../lib/auth'

const LANDING = 'uzPeXPb9EmYeMJ1GCvUWux'
const SIGN_UP = 'iLk8TBiCCthbFoRepvejnN'
const LOG_IN = 'txTgE53PNAheqhCLAGJJ5f'
const DASHBOARD = 'gbvo3Zdnjw8ooqcraDBbhb'
const CLASSES = 'classes'
const WEEKLY_REPORT = 'weekly-report'
const ADD_CHILD = 'add-child'
const TEACHER_DASHBOARD = 'teacher-dashboard'
const MESSAGES = 'messages'
const PARENT_SETTINGS = 'parent-settings'
const KID_MODE = 'kid-mode'
const TEACHER_MESSAGES = 'teacher-messages'
const SCHOOL_SIGN_UP = 'school-signup'
const SCHOOL_DASHBOARD = 'school-dashboard'
const TEACHER_INVITE_ACCEPT = 'teacher-invite-accept'
const TUTOR_INVITE_ACCEPT = 'tutor-invite-accept'
const TEACHER_ATTENDANCE = 'teacher-attendance'
const TEACHER_GRADING = 'teacher-grading'
const TEACHER_TIMETABLE = 'teacher-timetable'
const TEACHER_STAFF = 'teacher-staff'
const TEACHER_LIBRARY = 'teacher-library'
const REPORT_CARD = 'report-card'

/** A teacher-invite email link lands here with `?inviteToken=...`, ahead of any other screen. */
const inviteTokenFromUrl = () => new URLSearchParams(window.location.search).get('inviteToken')
/** A tutor-invite email link lands here with `?tutorInviteToken=...`, ahead of any other screen. */
const tutorInviteTokenFromUrl = () => new URLSearchParams(window.location.search).get('tutorInviteToken')

const TAB_SCREEN = { home: DASHBOARD, classes: CLASSES, reports: WEEKLY_REPORT, messages: MESSAGES, settings: PARENT_SETTINGS } as const

/** Every screen's own URL path, so the address bar reflects where you are and a refresh or the
 * browser's back/forward buttons land you back on the right one. Not every screen needs an entry
 * here — invite-accept screens stay token-driven, and the landing page is the root itself. */
const SCREEN_PATH: Record<string, string> = {
  [SIGN_UP]: '/sign-up',
  [LOG_IN]: '/log-in',
  [SCHOOL_SIGN_UP]: '/school-signup',
  [DASHBOARD]: '/dashboard',
  [CLASSES]: '/classes',
  [WEEKLY_REPORT]: '/reports',
  [ADD_CHILD]: '/add-child',
  [REPORT_CARD]: '/report-card',
  [MESSAGES]: '/messages',
  [PARENT_SETTINGS]: '/settings',
  [KID_MODE]: '/kid-mode',
  [TEACHER_DASHBOARD]: '/teacher',
  [TEACHER_MESSAGES]: '/teacher/messages',
  [TEACHER_ATTENDANCE]: '/teacher/attendance',
  [TEACHER_GRADING]: '/teacher/grading',
  [TEACHER_TIMETABLE]: '/teacher/timetable',
  [TEACHER_STAFF]: '/teacher/staff',
  [TEACHER_LIBRARY]: '/teacher/library',
  [SCHOOL_DASHBOARD]: '/school',
}
const PATH_SCREEN: Record<string, string> = Object.fromEntries(Object.entries(SCREEN_PATH).map(([s, p]) => [p, s]))

/** The app is served both at the site root and at /pages/brighttwig/ (same bundle, either way) —
 * figure out which one this load is under, once, so every path we build/parse strips the right prefix. */
const BASE = (() => {
  const p = window.location.pathname
  return p === '/pages/brighttwig' || p.startsWith('/pages/brighttwig/') ? '/pages/brighttwig' : ''
})()

const stripTrailingSlash = (path: string) => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path)

/** The screen for the current (or a given) URL, falling back to the landing page for anything unrecognized. */
const screenFromPath = (pathname: string = window.location.pathname) => {
  const suffix = stripTrailingSlash(pathname.slice(BASE.length)) || '/'
  return PATH_SCREEN[suffix] ?? LANDING
}

/** Builds the full path (including the app's base) for a screen, e.g. `/pages/brighttwig/classes`. */
const pathFor = (screen: string) => {
  const suffix = SCREEN_PATH[screen]
  if (!suffix) return BASE ? `${BASE}/` : '/'
  return `${BASE}${suffix}`
}

const childIdFromUrl = () => new URLSearchParams(window.location.search).get('child')
/** Paystack's callback always lands on the bare root (`billingReturn=<reference>`), regardless of
 * which screen initiated checkout — so the landing-page redirect below needs to recognize it and
 * send a parent back to Settings specifically, where the verification logic lives. */
const hasBillingReturn = () => new URLSearchParams(window.location.search).has('billingReturn')

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'web'

type Props = { start?: string }

export default function Prototype({ start }: Props) {
  const [inviteToken] = useState(inviteTokenFromUrl)
  const [tutorInviteToken] = useState(tutorInviteTokenFromUrl)
  const [screen, setScreen] = useState(() =>
    inviteToken ? TEACHER_INVITE_ACCEPT : tutorInviteToken ? TUTOR_INVITE_ACCEPT : start ? start : screenFromPath(),
  )
  const [busy, setBusy] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [account, setAccount] = useState<Account | null>(null)
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)
  const [messageChild, setMessageChild] = useState<{ id: string; name: string } | null>(null)
  const [signUpError, setSignUpError] = useState<string | null>(null)
  const [logInError, setLogInError] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(!start && !inviteToken && !tutorInviteToken)

  const screenFor = (acc: Account) =>
    acc.role === 'teacher' || acc.role === 'tutor' ? TEACHER_DASHBOARD : acc.role === 'school_admin' ? SCHOOL_DASHBOARD : DASHBOARD

  /** A fresh sign-up/log-in/invite-accept: always jump to that account's home screen and update the URL to match. */
  const enterAccount = (acc: Account) => {
    setAccount(acc)
    if (acc.role === 'parent') setSelectedChildId(acc.children[0]?.id ?? null)
    go(screenFor(acc))
  }

  /** A page-load session resume: keep whatever screen the URL already resolved to — don't bounce
   * the visitor back to their home screen just because they refreshed on, say, Classes. Only
   * redirect when the URL didn't specify anything (the bare root resolves to the landing page). */
  const restoreAccount = async (acc: Account) => {
    setAccount(acc)
    if (acc.role === 'parent') {
      const fromUrl = childIdFromUrl()
      const valid = fromUrl && acc.children.some((c) => c.id === fromUrl)
      setSelectedChildId(valid ? fromUrl : (acc.children[0]?.id ?? null))
      if (screen === LANDING) setScreen(hasBillingReturn() ? PARENT_SETTINGS : DASHBOARD)
      return
    }
    if (acc.role === 'teacher' || acc.role === 'tutor') {
      if (screen === LANDING) setScreen(TEACHER_DASHBOARD)
      if (screen === TEACHER_MESSAGES) {
        const childId = childIdFromUrl()
        const found = childId ? await getRoster().then((r) => r.roster.find((c) => c.id === childId)).catch(() => undefined) : undefined
        if (found) setMessageChild({ id: found.id, name: found.name })
        else setScreen(TEACHER_DASHBOARD)
      }
      return
    }
    if (acc.role === 'school_admin' && screen === LANDING) setScreen(SCHOOL_DASHBOARD)
  }

  useEffect(() => {
    if (start || inviteToken || tutorInviteToken) return
    loadAccount()
      .then((found) => (found ? restoreAccount(found) : undefined))
      .catch((err) => console.error('Failed to restore session', err))
      .finally(() => setRestoring(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start])

  /** Browser back/forward: just re-resolve from the URL the browser already moved to — never push a new entry here. */
  useEffect(() => {
    const onPopState = () => {
      const next = screenFromPath()
      setScreen(next)
      if (account?.role === 'parent') {
        const fromUrl = childIdFromUrl()
        if (fromUrl && account.children.some((c) => c.id === fromUrl)) setSelectedChildId(fromUrl)
      }
      if (next === TEACHER_MESSAGES && (account?.role === 'teacher' || account?.role === 'tutor')) {
        const childId = childIdFromUrl()
        if (childId && childId !== messageChild?.id) {
          getRoster()
            .then((r) => r.roster.find((c) => c.id === childId))
            .then((found) => setMessageChild(found ? { id: found.id, name: found.name } : null))
            .catch(() => setMessageChild(null))
        }
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, messageChild])

  const go = (s: string, opts?: { child?: string | null; replace?: boolean }) => {
    setBusy(false)
    setScreen(s)
    let path = pathFor(s)
    if (opts?.child) path += `?child=${encodeURIComponent(opts.child)}`
    const current = window.location.pathname + window.location.search
    if (path === current) return
    const state = { screen: s }
    if (opts?.replace) window.history.replaceState(state, '', path)
    else window.history.pushState(state, '', path)
  }

  /** Same as `go`, but carries the currently-selected child along as `?child=`, so a refresh or
   * the back button lands on the same kid's Classes/Reports/Messages/Dashboard, not just the screen. */
  const goChild = (s: string, childId?: string | null, opts?: { replace?: boolean }) =>
    go(s, { child: childId ?? selectedChildId, ...opts })

  const goTab = (tab: keyof typeof TAB_SCREEN) => goChild(TAB_SCREEN[tab])

  const handleSignUp = async (values: SignUpValues) => {
    setBusy(true)
    setSignUpError(null)
    try {
      const created = await signUp(values)
      setIsNew(true)
      enterAccount(created)
    } catch (err) {
      setSignUpError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleSchoolSignUp = async (values: SchoolSignUpValues) => {
    setBusy(true)
    setSignUpError(null)
    try {
      const created = await schoolSignUp(values)
      enterAccount(created)
    } catch (err) {
      setSignUpError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleAcceptInvite = async (values: AcceptInviteValues) => {
    if (!inviteToken) return
    setBusy(true)
    setSignUpError(null)
    try {
      const created = await acceptTeacherInvite({ token: inviteToken, ...values })
      enterAccount(created)
    } catch (err) {
      setSignUpError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleAcceptTutorInvite = async (values: AcceptTutorInviteValues) => {
    if (!tutorInviteToken) return
    setBusy(true)
    setSignUpError(null)
    try {
      const created = await acceptTutorInvite({ token: tutorInviteToken, ...values })
      enterAccount(created)
    } catch (err) {
      setSignUpError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleLogIn = async (values: LogInValues) => {
    setBusy(true)
    setLogInError(null)
    try {
      const found = await logIn(values)
      setIsNew(false)
      enterAccount(found)
    } catch (err) {
      setLogInError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    await logOut()
    setAccount(null)
    setSelectedChildId(null)
    go(LANDING)
  }

  /** Updates a child's avatar in place, so every screen reflects it without a refetch. */
  const handleAvatarUploaded = (childId: string, url: string) => {
    setAccount((acc) =>
      acc?.role === 'parent'
        ? { ...acc, children: acc.children.map((c) => (c.id === childId ? { ...c, avatarUrl: url } : c)) }
        : acc,
    )
  }

  /** Marks a child as having a PIN set, so the kid-mode picker reflects it without a refetch. */
  const handlePinSet = (childId: string) => {
    setAccount((acc) =>
      acc?.role === 'parent'
        ? { ...acc, children: acc.children.map((c) => (c.id === childId ? { ...c, hasPin: true } : c)) }
        : acc,
    )
  }

  const handleAddChild = (child: ChildSummary) => {
    setAccount((acc) => (acc?.role === 'parent' ? { ...acc, children: [...acc.children, child] } : acc))
    setSelectedChildId(child.id)
    setIsNew(false)
    goChild(DASHBOARD, child.id)
  }

  if (restoring) return null

  if (screen === SIGN_UP) {
    return (
      <SignUp
        state={busy ? 'submitting' : signUpError ? 'error' : 'default'}
        errorMessage={signUpError ?? undefined}
        onSubmit={handleSignUp}
        onLogin={() => go(LOG_IN)}
        onHome={() => go(LANDING)}
      />
    )
  }
  if (screen === SCHOOL_SIGN_UP) {
    return (
      <SchoolSignUp
        busy={busy}
        errorMessage={signUpError ?? undefined}
        onSubmit={handleSchoolSignUp}
        onLogin={() => go(LOG_IN)}
        onHome={() => go(LANDING)}
      />
    )
  }
  if (screen === TEACHER_INVITE_ACCEPT && inviteToken) {
    return (
      <TeacherInviteAccept
        busy={busy}
        errorMessage={signUpError ?? undefined}
        onSubmit={handleAcceptInvite}
        onHome={() => go(LANDING)}
      />
    )
  }
  if (screen === TUTOR_INVITE_ACCEPT && tutorInviteToken) {
    return (
      <TutorInviteAccept
        busy={busy}
        errorMessage={signUpError ?? undefined}
        onSubmit={handleAcceptTutorInvite}
        onHome={() => go(LANDING)}
      />
    )
  }
  if (screen === LOG_IN) {
    return (
      <LogIn
        state={busy ? 'loading' : logInError ? 'error' : 'default'}
        errorMessage={logInError ?? undefined}
        onSubmit={handleLogIn}
        onSignUp={() => go(SIGN_UP)}
        onHome={() => go(LANDING)}
      />
    )
  }
  if (screen === TEACHER_DASHBOARD && (account?.role === 'teacher' || account?.role === 'tutor')) {
    return (
      <TeacherDashboard
        teacherName={account.name}
        onLogout={handleLogout}
        onMessageChild={(id, name) => {
          setMessageChild({ id, name })
          go(TEACHER_MESSAGES, { child: id })
        }}
        onTakeAttendance={() => go(TEACHER_ATTENDANCE)}
        onGrading={() => go(TEACHER_GRADING)}
        onTimetable={() => go(TEACHER_TIMETABLE)}
        onMyProfile={() => go(TEACHER_STAFF)}
        onLibrary={() => go(TEACHER_LIBRARY)}
      />
    )
  }
  if (screen === TEACHER_MESSAGES && (account?.role === 'teacher' || account?.role === 'tutor') && messageChild) {
    return <TeacherMessages childId={messageChild.id} childName={messageChild.name} onBack={() => go(TEACHER_DASHBOARD)} />
  }
  if (screen === TEACHER_ATTENDANCE && (account?.role === 'teacher' || account?.role === 'tutor')) {
    return <TeacherAttendance onBack={() => go(TEACHER_DASHBOARD)} />
  }
  if (screen === TEACHER_GRADING && (account?.role === 'teacher' || account?.role === 'tutor')) {
    return <TeacherGrading onBack={() => go(TEACHER_DASHBOARD)} />
  }
  if (screen === TEACHER_TIMETABLE && (account?.role === 'teacher' || account?.role === 'tutor')) {
    return <TeacherTimetable onBack={() => go(TEACHER_DASHBOARD)} />
  }
  if (screen === TEACHER_STAFF && (account?.role === 'teacher' || account?.role === 'tutor')) {
    return <TeacherStaff onBack={() => go(TEACHER_DASHBOARD)} />
  }
  if (screen === TEACHER_LIBRARY && (account?.role === 'teacher' || account?.role === 'tutor')) {
    return <TeacherLibrary onBack={() => go(TEACHER_DASHBOARD)} />
  }
  if (screen === SCHOOL_DASHBOARD && account?.role === 'school_admin') {
    return <SchoolDashboard schoolName={account.school?.name ?? account.name} onLogout={handleLogout} />
  }

  if (account?.role === 'parent' && account.children.length > 0) {
    const child = account.children.find((c) => c.id === selectedChildId) ?? account.children[0]

    if (screen === ADD_CHILD) {
      return <AddChild onBack={() => go(DASHBOARD)} onAdded={handleAddChild} />
    }
    if (screen === DASHBOARD) {
      return (
        <Dashboard
          state={isNew ? 'new account' : 'default'}
          parentName={account.parentName}
          childName={child.name}
          childClass={child.class}
          streak={child.streak}
          kids={account.children}
          selectedChildId={child.id}
          onSelectChild={(id) => {
            setSelectedChildId(id)
            goChild(DASHBOARD, id, { replace: true })
          }}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onLogout={handleLogout}
          onNavigate={goTab}
          onKidMode={() => go(KID_MODE)}
        />
      )
    }
    if (screen === KID_MODE) {
      return <KidMode kids={account.children} onExit={() => go(DASHBOARD)} />
    }
    if (screen === CLASSES) {
      return (
        <Classes
          childId={child.id}
          childName={child.name}
          childClass={child.class}
          kids={account.children}
          onNavigate={goTab}
          onSelectChild={(id) => {
            setSelectedChildId(id)
            goChild(CLASSES, id, { replace: true })
          }}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onLogout={handleLogout}
        />
      )
    }
    if (screen === WEEKLY_REPORT) {
      return (
        <WeeklyReport
          childId={child.id}
          childName={child.name}
          childClass={child.class}
          kids={account.children}
          onNavigate={goTab}
          onSelectChild={(id) => {
            setSelectedChildId(id)
            goChild(WEEKLY_REPORT, id, { replace: true })
          }}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onLogout={handleLogout}
          onViewReportCard={() => goChild(REPORT_CARD)}
        />
      )
    }
    if (screen === REPORT_CARD) {
      return <ReportCard childId={child.id} onBack={() => goChild(WEEKLY_REPORT)} />
    }
    if (screen === MESSAGES) {
      return (
        <Messages
          childId={child.id}
          childName={child.name}
          kids={account.children}
          onNavigate={goTab}
          onSelectChild={(id) => {
            setSelectedChildId(id)
            goChild(MESSAGES, id, { replace: true })
          }}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onLogout={handleLogout}
        />
      )
    }
    if (screen === PARENT_SETTINGS) {
      return (
        <ParentSettings
          childId={child.id}
          kids={account.children}
          onNavigate={goTab}
          onSelectChild={(id) => {
            setSelectedChildId(id)
            goChild(PARENT_SETTINGS, id, { replace: true })
          }}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onPinSet={handlePinSet}
          onLogout={handleLogout}
        />
      )
    }
  }

  return <LandingPage onStart={() => go(SIGN_UP)} onLogin={() => go(LOG_IN)} onSchool={() => go(SCHOOL_SIGN_UP)} />
}
