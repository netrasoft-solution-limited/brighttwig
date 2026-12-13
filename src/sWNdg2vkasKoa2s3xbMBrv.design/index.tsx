import React, { useEffect, useState } from 'react'

import LandingPage from '../uzPeXPb9EmYeMJ1GCvUWux.screen'
import SignUp, { type SignUpValues } from '../iLk8TBiCCthbFoRepvejnN.screen'
import LogIn, { type LogInValues } from '../txTgE53PNAheqhCLAGJJ5f.screen'
import Dashboard from '../gbvo3Zdnjw8ooqcraDBbhb.screen'
import Classes from '../classes'
import WeeklyReport from '../weekly-report'
import AddChild from '../add-child'
import TeacherSignUp, { type TeacherSignUpValues } from '../teacher-signup'
import TeacherDashboard from '../teacher-dashboard'
import Messages from '../messages'
import TeacherMessages from '../teacher-messages'
import { loadAccount, logIn, logOut, signUp, teacherSignUp, type Account, type ChildSummary } from '../lib/auth'

const LANDING = 'uzPeXPb9EmYeMJ1GCvUWux'
const SIGN_UP = 'iLk8TBiCCthbFoRepvejnN'
const LOG_IN = 'txTgE53PNAheqhCLAGJJ5f'
const DASHBOARD = 'gbvo3Zdnjw8ooqcraDBbhb'
const CLASSES = 'classes'
const WEEKLY_REPORT = 'weekly-report'
const ADD_CHILD = 'add-child'
const TEACHER_SIGN_UP = 'teacher-signup'
const TEACHER_DASHBOARD = 'teacher-dashboard'
const MESSAGES = 'messages'
const TEACHER_MESSAGES = 'teacher-messages'

const TAB_SCREEN = { home: DASHBOARD, classes: CLASSES, reports: WEEKLY_REPORT, messages: MESSAGES } as const

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'web'

type Props = { start?: string }

export default function Prototype({ start }: Props) {
  const [screen, setScreen] = useState(() => start ?? LANDING)
  const [busy, setBusy] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [account, setAccount] = useState<Account | null>(null)
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)
  const [messageChild, setMessageChild] = useState<{ id: string; name: string } | null>(null)
  const [signUpError, setSignUpError] = useState<string | null>(null)
  const [logInError, setLogInError] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(!start)

  const screenFor = (acc: Account) => (acc.role === 'teacher' ? TEACHER_DASHBOARD : DASHBOARD)

  const enterAccount = (acc: Account) => {
    setAccount(acc)
    if (acc.role === 'parent') setSelectedChildId(acc.children[0]?.id ?? null)
    setScreen(screenFor(acc))
  }

  useEffect(() => {
    if (start) return
    loadAccount()
      .then((found) => {
        if (found) enterAccount(found)
      })
      .catch((err) => console.error('Failed to restore session', err))
      .finally(() => setRestoring(false))
  }, [start])

  const go = (s: string) => {
    setBusy(false)
    setScreen(s)
  }

  const goTab = (tab: keyof typeof TAB_SCREEN) => go(TAB_SCREEN[tab])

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

  const handleTeacherSignUp = async (values: TeacherSignUpValues) => {
    setBusy(true)
    setSignUpError(null)
    try {
      const created = await teacherSignUp(values)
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

  const handleAddChild = (child: ChildSummary) => {
    setAccount((acc) => (acc?.role === 'parent' ? { ...acc, children: [...acc.children, child] } : acc))
    setSelectedChildId(child.id)
    setIsNew(false)
    go(DASHBOARD)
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
        onTeacher={() => go(TEACHER_SIGN_UP)}
      />
    )
  }
  if (screen === TEACHER_SIGN_UP) {
    return (
      <TeacherSignUp
        busy={busy}
        errorMessage={signUpError ?? undefined}
        onSubmit={handleTeacherSignUp}
        onLogin={() => go(LOG_IN)}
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
  if (screen === TEACHER_DASHBOARD && account?.role === 'teacher') {
    return (
      <TeacherDashboard
        teacherName={account.name}
        onLogout={handleLogout}
        onMessageChild={(id, name) => {
          setMessageChild({ id, name })
          go(TEACHER_MESSAGES)
        }}
      />
    )
  }
  if (screen === TEACHER_MESSAGES && account?.role === 'teacher' && messageChild) {
    return <TeacherMessages childId={messageChild.id} childName={messageChild.name} onBack={() => go(TEACHER_DASHBOARD)} />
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
          onSelectChild={setSelectedChildId}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onLogout={handleLogout}
          onNavigate={goTab}
        />
      )
    }
    if (screen === CLASSES) {
      return (
        <Classes
          childId={child.id}
          childName={child.name}
          childClass={child.class}
          kids={account.children}
          onNavigate={goTab}
          onSelectChild={setSelectedChildId}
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
          onSelectChild={setSelectedChildId}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onLogout={handleLogout}
        />
      )
    }
    if (screen === MESSAGES) {
      return (
        <Messages
          childId={child.id}
          childName={child.name}
          kids={account.children}
          onNavigate={goTab}
          onSelectChild={setSelectedChildId}
          onAddChild={() => go(ADD_CHILD)}
          onAvatarUploaded={handleAvatarUploaded}
          onLogout={handleLogout}
        />
      )
    }
  }

  return <LandingPage onStart={() => go(SIGN_UP)} onLogin={() => go(LOG_IN)} />
}
