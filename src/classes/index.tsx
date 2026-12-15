import React, { useEffect, useState } from 'react'
import { BookOpen, Calendar, Check, Loader2, Lock, School, Sparkles, Users, Video } from 'lucide-react'

import { Sidebar } from '../gbvo3Zdnjw8ooqcraDBbhb.screen/components/Sidebar'
import { CLASS_INFO } from '../gbvo3Zdnjw8ooqcraDBbhb.screen/index'
import LessonPlayer from '../lesson-player'
import LiveClassRoom from '../shared/brighttwig/LiveClassRoom'
import { getAvailableTutors, joinClassroom, joinTutorClassroom, type AvailableTutor } from '../lib/classroom'
import { getLessons, type Lesson } from '../lib/lessons'
import { getChildLibrary, type ChildLoan } from '../lib/library'
import { getLiveSessionsForChild, joinLiveSession, type ChildLiveSession } from '../lib/live-sessions'
import { getChildTimetable, minutesToClock, DAY_NAMES, type ChildTimetable } from '../lib/timetable'
import { ApiError } from '../lib/api'
import type { ChildSummary } from '../lib/auth'

type Tab = 'home' | 'classes' | 'reports' | 'messages' | 'settings'

type Props = {
  childId: string
  childName: string
  childClass: number
  kids: ChildSummary[]
  onNavigate?: (tab: Tab) => void
  onSelectChild?: (id: string) => void
  onAddChild?: () => void
  onAvatarUploaded?: (childId: string, url: string) => void
  onLogout?: () => void
}

export default function Classes({
  childId,
  childName,
  childClass,
  kids,
  onNavigate,
  onSelectChild,
  onAddChild,
  onAvatarUploaded,
  onLogout,
}: Props) {
  const cls = CLASS_INFO[childClass - 1] ?? CLASS_INFO[2]
  const [lessons, setLessons] = useState<Lesson[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [openLesson, setOpenLesson] = useState<Lesson | null>(null)
  const [joinBusy, setJoinBusy] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(null)
  const [joinedName, setJoinedName] = useState<string | null>(null)
  const [showCodeForm, setShowCodeForm] = useState(false)
  const hasClassroom = kids.find((k) => k.id === childId)?.hasClassroom ?? false
  const [timetable, setTimetable] = useState<ChildTimetable | null>(null)
  const [loans, setLoans] = useState<ChildLoan[]>([])
  const [liveSessions, setLiveSessions] = useState<ChildLiveSession[]>([])
  const [activeRoom, setActiveRoom] = useState<string | null>(null)
  const [joiningSessionId, setJoiningSessionId] = useState<string | null>(null)

  const loadLiveSessions = () => {
    getLiveSessionsForChild(childId)
      .then(setLiveSessions)
      .catch(() => undefined)
  }

  useEffect(() => {
    loadLiveSessions()
    const interval = setInterval(loadLiveSessions, 60_000)
    return () => clearInterval(interval)
  }, [childId])

  const enterLiveClass = async (sessionId: string) => {
    setJoiningSessionId(sessionId)
    try {
      const { roomName } = await joinLiveSession(childId, sessionId)
      setActiveRoom(roomName)
    } catch {
      loadLiveSessions()
    } finally {
      setJoiningSessionId(null)
    }
  }

  const join = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const code = String(new FormData(e.currentTarget).get('code') ?? '')
    setJoinBusy(true)
    setJoinError(null)
    try {
      const { classroomName } = await joinClassroom(childId, code)
      setJoinedName(classroomName)
      loadTimetable()
      loadLiveSessions()
    } catch (err) {
      setJoinError(err instanceof ApiError ? err.message : 'Couldn’t join that classroom. Try again.')
    } finally {
      setJoinBusy(false)
    }
  }

  const load = () => {
    setError(null)
    setLessons(null)
    getLessons(childId)
      .then(setLessons)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load this class.'))
  }

  const loadTimetable = () => {
    getChildTimetable(childId)
      .then(setTimetable)
      .catch(() => undefined)
  }

  useEffect(loadTimetable, [childId])

  useEffect(() => {
    getChildLibrary(childId)
      .then(setLoans)
      .catch(() => undefined)
  }, [childId])

  useEffect(load, [childId])

  if (activeRoom) {
    return (
      <LiveClassRoom
        roomName={activeRoom}
        displayName={childName}
        onLeave={() => {
          setActiveRoom(null)
          loadLiveSessions()
        }}
      />
    )
  }

  if (openLesson) {
    return (
      <LessonPlayer
        lesson={openLesson}
        childId={childId}
        childName={childName}
        onBack={() => setOpenLesson(null)}
        onDone={() => {
          setOpenLesson(null)
          load()
        }}
      />
    )
  }

  return (
    <div className="flex min-h-full bg-cream font-sans text-navy antialiased lg:h-screen">
      <Sidebar
        kids={kids}
        selectedChildId={childId}
        onSelectChild={onSelectChild}
        onAddChild={onAddChild}
        onAvatarUploaded={onAvatarUploaded}
        active="classes"
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="min-w-0 flex-1 px-5 pb-28 pt-6 sm:px-8 lg:overflow-y-auto lg:px-10 lg:pb-12 lg:pt-8">
        <header>
          <button onClick={() => onNavigate?.('home')} className="text-[13px] font-bold text-muted hover:text-navy">
            ← Back to dashboard
          </button>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Classes</h1>
          <p className="mt-1 text-[14px] font-bold text-muted">A class that grows with {childName}</p>
        </header>

        <section className={`mt-6 rounded-[26px] p-6 sm:p-8 ${cls.bg} ${cls.text}`}>
          <p className="text-[13px] font-bold opacity-80">{childName}’s class</p>
          <h2 className="mt-1 font-display text-2xl font-bold">Class {cls.n} · {cls.name}</h2>

          {error && (
            <div role="alert" className="mt-4 rounded-2xl bg-white/90 px-4 py-3 text-[13px] font-bold text-tomato">
              {error}
            </div>
          )}

          {!lessons && !error && <p className="mt-4 text-[14px] font-semibold opacity-80">Loading…</p>}

          {lessons && (
            <ul className="mt-5 space-y-2.5">
              {lessons.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => setOpenLesson(l)}
                    className="flex w-full items-center gap-3 rounded-2xl bg-white/95 p-4 text-left text-navy transition-transform duration-150 hover:-translate-y-px"
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${l.mastered ? 'bg-leaf text-white' : l.completed ? 'bg-sun-soft text-[#c98a00]' : 'bg-cream text-faded'}`}>
                      {l.completed ? <Check className="size-4" strokeWidth={3.5} /> : <Sparkles className="size-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-extrabold">{l.title}</p>
                      <p className="text-[12px] font-bold text-muted">
                        {l.subject} · {l.minutes} min{l.completed ? ` · ${l.mastered ? 'Mastered' : 'Attempted — try again?'}` : ''}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {liveSessions.length > 0 && (
          <section className="mt-5 rounded-[26px] bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream"><Video className="size-5" strokeWidth={2.5} /></span>
              <div>
                <h2 className="font-display text-lg font-bold">Live classes</h2>
                <p className="text-[13px] font-bold text-muted">Video sessions taught by {childName}'s tutor</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {liveSessions.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3.5">
                  <p className="text-[13px] font-extrabold">
                    {new Date(s.scheduledAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · {s.durationMinutes} min
                  </p>
                  {s.joinableNow ? (
                    <button
                      onClick={() => enterLiveClass(s.id)}
                      disabled={joiningSessionId === s.id}
                      className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-leaf px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                    >
                      {joiningSessionId === s.id && <Loader2 className="size-3.5 animate-spin" />} Join now
                    </button>
                  ) : (
                    <span className="whitespace-nowrap text-[12px] font-bold text-muted">Not open yet</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-5 rounded-[26px] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream"><School className="size-5" strokeWidth={2.5} /></span>
            <div>
              <h2 className="font-display text-lg font-bold">Your teacher's classroom</h2>
              <p className="text-[13px] font-bold text-muted">
                {hasClassroom || joinedName ? `Linked to share ${childName}'s progress.` : `Find a BrightTwig tutor, or link a code from school.`}
              </p>
            </div>
          </div>

          {joinedName ? (
            <p className="mt-4 text-[14px] font-bold text-leaf">Joined {joinedName}.</p>
          ) : hasClassroom ? (
            <p className="mt-4 text-[14px] font-bold text-leaf">✓ Connected to a classroom.</p>
          ) : (
            <>
              <TutorBrowser
                childId={childId}
                childName={childName}
                childClass={childClass}
                onJoined={(name) => {
                  setJoinedName(name)
                  loadTimetable()
                  loadLiveSessions()
                }}
              />

              {showCodeForm ? (
                <form className="mt-4 flex flex-wrap gap-3" onSubmit={join}>
                  <input
                    name="code"
                    placeholder="e.g. K7Q2P9"
                    maxLength={6}
                    required
                    className="w-40 rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[15px] font-bold uppercase tracking-[0.1em] text-navy outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-faded focus:border-navy"
                  />
                  <button
                    type="submit"
                    disabled={joinBusy}
                    className="flex items-center gap-2 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                  >
                    {joinBusy && <Loader2 className="size-3.5 animate-spin" />} Join classroom
                  </button>
                </form>
              ) : (
                <button onClick={() => setShowCodeForm(true)} className="mt-4 text-[13px] font-bold text-muted hover:text-navy">
                  Got a code from school instead?
                </button>
              )}
            </>
          )}
          {joinError && (
            <div role="alert" className="mt-3 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
              {joinError}
            </div>
          )}
        </section>

        {timetable?.linked && timetable.slots.length > 0 && (
          <section className="mt-5 rounded-[26px] bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream"><Calendar className="size-5" strokeWidth={2.5} /></span>
              <div>
                <h2 className="font-display text-lg font-bold">This week's schedule</h2>
                <p className="text-[13px] font-bold text-muted">{timetable.classroomName}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {timetable.slots.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3.5">
                  <p className="text-[13px] font-extrabold">
                    {DAY_NAMES[s.dayOfWeek]} · {minutesToClock(s.startMinute)}–{minutesToClock(s.endMinute)}
                    {s.subject ? ` · ${s.subject}` : ''}
                  </p>
                  {s.room && <p className="text-[12px] font-bold text-muted">{s.room}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {loans.length > 0 && (
          <section className="mt-5 rounded-[26px] bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream"><BookOpen className="size-5" strokeWidth={2.5} /></span>
              <div>
                <h2 className="font-display text-lg font-bold">Library</h2>
                <p className="text-[13px] font-bold text-muted">Books {childName} has borrowed from class</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {loans.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3.5">
                  <p className="text-[13px] font-extrabold">
                    {l.title}
                    {l.author ? ` · ${l.author}` : ''}
                  </p>
                  <p className="text-[12px] font-bold text-muted">
                    {l.returnedAt ? `Returned ${new Date(l.returnedAt).toLocaleDateString()}` : `Due ${new Date(l.dueAt).toLocaleDateString()}`}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <h2 className="mt-8 font-display text-xl font-bold">The five stages</h2>
        <p className="mt-1 text-[13px] font-bold text-muted">Classes unlock as {childName} grows — each builds on the last.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {CLASS_INFO.map((c, i) => {
            const stage = STAGES[i]
            const isCurrent = c.n === cls.n
            return (
              <li key={c.n} className={`rounded-[22px] p-5 ${isCurrent ? `${c.bg} ${c.text}` : 'bg-white text-navy opacity-60'}`}>
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold">Class {c.n} · {c.name}</span>
                  {!isCurrent && <Lock className="size-4" strokeWidth={2.5} />}
                </div>
                <p className="mt-1 text-[12px] font-bold opacity-80">Ages {stage.age}</p>
                <p className="mt-2 text-[13px] font-semibold leading-relaxed opacity-90">{stage.subjects}</p>
              </li>
            )
          })}
        </ul>
      </main>
    </div>
  )
}

function TutorBrowser({
  childId,
  childName,
  childClass,
  onJoined,
}: {
  childId: string
  childName: string
  childClass: number
  onJoined: (classroomName: string) => void
}) {
  const [tutors, setTutors] = useState<AvailableTutor[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    setTutors(null)
    setError(null)
    getAvailableTutors(childClass)
      .then(setTutors)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load tutors.'))
  }, [childClass])

  const choose = async (classroomId: string) => {
    setBusyId(classroomId)
    setError(null)
    try {
      const { classroomName } = await joinTutorClassroom(childId, classroomId)
      onJoined(classroomName)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t join that tutor’s class.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mt-4">
      {error && (
        <div role="alert" className="mb-3 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
          {error}
        </div>
      )}
      {!tutors ? (
        <p className="text-[13px] font-semibold text-muted">Looking for a BrightTwig tutor for {childName}…</p>
      ) : tutors.length === 0 ? (
        <p className="text-[13px] font-semibold text-muted">No BrightTwig tutor is taking Class {childClass} right now — check back soon, or link a school code below.</p>
      ) : (
        <ul className="space-y-2.5">
          {tutors.map((t) => (
            <li key={t.classroomId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white"><Users className="size-4" /></span>
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold">{t.tutorName}{t.title ? ` · ${t.title}` : ''}</p>
                  {t.bio && <p className="text-[12px] font-semibold text-muted">{t.bio}</p>}
                  <p className="text-[11px] font-bold text-faded">{t.enrolledCount} famil{t.enrolledCount === 1 ? 'y' : 'ies'} learning already</p>
                </div>
              </div>
              <button
                onClick={() => choose(t.classroomId)}
                disabled={busyId !== null}
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
              >
                {busyId === t.classroomId && <Loader2 className="size-3.5 animate-spin" />} Choose this tutor
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const STAGES = [
  { age: '5–6', subjects: 'Letter sounds, counting to 100, shapes and colours.' },
  { age: '6–7', subjects: 'Story reading, addition, subtraction, plants and animals.' },
  { age: '7–8', subjects: 'Times tables, simple machines, intro to logic and coding.' },
  { age: '8–9', subjects: 'Fractions, the water cycle, maps and places.' },
  { age: '9–10', subjects: 'Decimals and data, mini-projects, public speaking.' },
]
