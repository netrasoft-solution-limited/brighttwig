import React, { useEffect, useState } from 'react'

import LandingPage from '../uzPeXPb9EmYeMJ1GCvUWux.screen'
import SignUp, { type SignUpValues } from '../iLk8TBiCCthbFoRepvejnN.screen'
import LogIn, { type LogInValues } from '../txTgE53PNAheqhCLAGJJ5f.screen'
import Dashboard from '../gbvo3Zdnjw8ooqcraDBbhb.screen'
import Classes from '../classes'
import WeeklyReport from '../weekly-report'
import TeacherSignUp, { type TeacherSignUpValues } from '../teacher-signup'
import TeacherDashboard from '../teacher-dashboard'
import { loadAccount, logIn, logOut, signUp, teacherSignUp, type Account } from '../lib/auth'

const LANDING = 'uzPeXPb9EmYeMJ1GCvUWux'
const SIGN_UP = 'iLk8TBiCCthbFoRepvejnN'
const LOG_IN = 'txTgE53PNAheqhCLAGJJ5f'
const DASHBOARD = 'gbvo3Zdnjw8ooqcraDBbhb'
const CLASSES = 'classes'
const WEEKLY_REPORT = 'weekly-report'
const TEACHER_SIGN_UP = 'teacher-signup'
const TEACHER_DASHBOARD = 'teacher-dashboard'

const TAB_SCREEN = { home: DASHBOARD, classes: CLASSES, reports: WEEKLY_REPORT } as const

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'web'

type Props = { start?: string }

export default function Prototype({ start }: Props) {
  const [screen, setScreen] = useState(() => start ?? LANDING)
  const [busy, setBusy] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [account, setAccount] = useState<Account | null>(null)
  const [signUpError, setSignUpError] = useState<string | null>(null)
  const [logInError, setLogInError] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(!start)

  const screenFor = (acc: Account) => (acc.role === 'teacher' ? TEACHER_DASHBOARD : DASHBOARD)

  useEffect(() => {
    if (start) return
    loadAccount()
      .then((found) => {
        if (found) {
          setAccount(found)
          setScreen(screenFor(found))
        }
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
      setAccount(created)
      setIsNew(true)
      setScreen(screenFor(created))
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
      setAccount(created)
      setScreen(screenFor(created))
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
      setAccount(found)
      setIsNew(false)
      setScreen(screenFor(found))
    } catch (err) {
      setLogInError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    await logOut()
    setAccount(null)
    go(LANDING)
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
    return <TeacherDashboard teacherName={account.name} onLogout={handleLogout} />
  }
  if (screen === DASHBOARD && account?.role === 'parent') {
    return (
      <Dashboard
        state={isNew ? 'new account' : 'default'}
        parentName={account.parentName}
        childName={account.child?.name}
        childClass={account.child?.class}
        streak={account.child?.streak}
        childAvatarUrl={account.child?.avatarUrl}
        onLogout={handleLogout}
        onNavigate={goTab}
      />
    )
  }
  if (screen === CLASSES && account?.role === 'parent' && account.child) {
    return (
      <Classes
        childName={account.child.name}
        childClass={account.child.class}
        childAvatarUrl={account.child.avatarUrl}
        onNavigate={goTab}
        onLogout={handleLogout}
      />
    )
  }
  if (screen === WEEKLY_REPORT && account?.role === 'parent' && account.child) {
    return (
      <WeeklyReport
        childName={account.child.name}
        childClass={account.child.class}
        childAvatarUrl={account.child.avatarUrl}
        onNavigate={goTab}
        onLogout={handleLogout}
      />
    )
  }
  return <LandingPage onStart={() => go(SIGN_UP)} onLogin={() => go(LOG_IN)} />
}
