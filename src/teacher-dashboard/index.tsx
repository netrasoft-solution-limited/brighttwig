import React, { useEffect, useRef, useState } from 'react'
import { BookOpen, Calendar, Camera, Check, ClipboardCheck, ClipboardList, Copy, Flame, Loader2, LogOut, MessageCircle, TriangleAlert, UserRound, Video, X } from 'lucide-react'

import { Logo } from '../shared/brighttwig/ui'
import { getRoster, type Roster } from '../lib/classroom'
import { cancelLiveSession, getTeacherLiveSessions, scheduleLiveSession, type TeacherLiveSession } from '../lib/live-sessions'
import { uploadClassroomCover } from '../lib/upload'
import { ApiError } from '../lib/api'

type Props = {
  teacherName: string
  onLogout?: () => void
  onMessageChild?: (childId: string, childName: string) => void
  onTakeAttendance?: () => void
  onGrading?: () => void
  onTimetable?: () => void
  onLibrary?: () => void
  onMyProfile?: () => void
}

export default function TeacherDashboard({ teacherName, onLogout, onMessageChild, onTakeAttendance, onGrading, onTimetable, onLibrary, onMyProfile }: Props) {
  const [roster, setRoster] = useState<Roster | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [cover, setCover] = useState<string | null>(null)
  const [coverBusy, setCoverBusy] = useState(false)
  const coverInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getRoster()
      .then((r) => {
        setRoster(r)
        setCover(r.coverPhotoUrl)
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load your classroom.'))
  }, [])

  const pickCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setCoverBusy(true)
    try {
      const { url } = await uploadClassroomCover(file)
      setCover(url)
    } catch {
      // The cover photo is a nice-to-have; a failed upload just leaves the old one in place.
    } finally {
      setCoverBusy(false)
    }
  }

  const copyCode = async () => {
    if (!roster) return
    await navigator.clipboard.writeText(roster.code).catch(() => undefined)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const needingSupport = roster?.roster.filter((c) => c.needsSupport).length ?? 0

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <header className="flex items-center justify-between px-5 py-6 sm:px-10">
        <Logo />
        <button onClick={onLogout} className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft">
          <LogOut className="size-3.5" strokeWidth={3} /> Log out
        </button>
      </header>

      <main className="mx-auto max-w-[960px] px-5 pb-16 sm:px-10">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Good evening, {teacherName}</h1>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {!roster && !error && <p className="mt-6 text-[14px] font-semibold text-muted">Loading…</p>}

        {roster && (
          <>
            <section className="relative mt-6 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[26px] bg-navy p-6 text-white sm:p-8">
              {cover && (
                <>
                  <img src={cover} alt="" className="absolute inset-0 size-full object-cover" />
                  <div className="absolute inset-0 bg-navy/70" />
                </>
              )}
              <div className="relative">
                <p className="text-[13px] font-bold text-white/70">Class {roster.classLevel}</p>
                <h2 className="mt-1 font-display text-2xl font-bold">{roster.name}</h2>
                <p className="mt-2 text-[14px] font-semibold text-white/80">Share this code with parents so they can link their child.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => coverInput.current?.click()}
                    disabled={coverBusy}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-extrabold backdrop-blur-sm transition-colors duration-150 hover:bg-white/25 disabled:opacity-60"
                  >
                    <Camera className="size-3.5" /> {coverBusy ? 'Uploading…' : cover ? 'Change photo' : 'Add a classroom photo'}
                  </button>
                  <button
                    onClick={onTakeAttendance}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-extrabold backdrop-blur-sm transition-colors duration-150 hover:bg-white/25"
                  >
                    <ClipboardList className="size-3.5" /> Take attendance
                  </button>
                  <button
                    onClick={onGrading}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-extrabold backdrop-blur-sm transition-colors duration-150 hover:bg-white/25"
                  >
                    <ClipboardCheck className="size-3.5" /> Grading
                  </button>
                  <button
                    onClick={onTimetable}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-extrabold backdrop-blur-sm transition-colors duration-150 hover:bg-white/25"
                  >
                    <Calendar className="size-3.5" /> Timetable
                  </button>
                  <button
                    onClick={onLibrary}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-extrabold backdrop-blur-sm transition-colors duration-150 hover:bg-white/25"
                  >
                    <BookOpen className="size-3.5" /> Library
                  </button>
                  <button
                    onClick={onMyProfile}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-extrabold backdrop-blur-sm transition-colors duration-150 hover:bg-white/25"
                  >
                    <UserRound className="size-3.5" /> My profile
                  </button>
                </div>
                <input ref={coverInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickCover} className="hidden" />
              </div>
              <button
                onClick={copyCode}
                className="relative flex items-center gap-3 whitespace-nowrap rounded-full bg-sun py-2.5 pl-6 pr-2.5 text-[16px] font-extrabold tracking-[0.1em] text-navy transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]"
              >
                {roster.code}
                <span className="grid size-7 place-items-center rounded-full bg-navy text-white">
                  {copied ? <Check className="size-3.5" strokeWidth={3} /> : <Copy className="size-3.5" />}
                </span>
              </button>
            </section>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <section className="rounded-[26px] bg-white p-6">
                <p className="text-[13px] font-bold text-muted">Students</p>
                <p className="mt-2 font-display text-3xl font-bold">{roster.roster.length}</p>
              </section>
              <section className="rounded-[26px] bg-white p-6">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-muted">
                  <TriangleAlert className="size-4 text-tomato" /> Need a check-in
                </p>
                <p className="mt-2 font-display text-3xl font-bold">{needingSupport}</p>
              </section>
            </div>

            <section className="mt-5 rounded-[26px] bg-white p-6">
              <h2 className="font-display text-xl font-bold">Class roster</h2>
              {roster.roster.length === 0 ? (
                <p className="mt-4 text-[14px] font-semibold text-muted">No students yet. Share the code above with parents to get started.</p>
              ) : (
                <ul className="mt-4 divide-y divide-cream">
                  {roster.roster.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-cream text-[13px] font-extrabold text-muted">
                          {c.avatarUrl ? <img src={c.avatarUrl} alt="" className="size-full object-cover" /> : c.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-[14px] font-extrabold">{c.name}</p>
                          <p className="flex items-center gap-1.5 text-[12px] font-bold text-muted">
                            <Flame className="size-3.5 text-tomato" /> {c.streak}-day streak · {c.lessonsMastered} of {c.lessonsTotal} mastered
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {c.needsSupport ? (
                          <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-tomato/10 px-3 py-1.5 text-[12px] font-extrabold text-tomato">
                            <TriangleAlert className="size-3.5" /> No activity this week
                          </span>
                        ) : (
                          <span className="whitespace-nowrap rounded-full bg-leaf/10 px-3 py-1.5 text-[12px] font-extrabold text-leaf">On track</span>
                        )}
                        <button
                          onClick={() => onMessageChild?.(c.id, c.name)}
                          className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cream px-3 py-1.5 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
                        >
                          <MessageCircle className="size-3.5" /> Message
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <LiveClassesSection />
          </>
        )}
      </main>
    </div>
  )
}

function LiveClassesSection() {
  const [sessions, setSessions] = useState<TeacherLiveSession[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [cancelingId, setCancelingId] = useState<string | null>(null)

  const load = () => {
    getTeacherLiveSessions()
      .then(setSessions)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load live classes.'))
  }

  useEffect(load, [])

  const schedule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const date = String(form.get('date') ?? '')
    const time = String(form.get('time') ?? '')
    const durationMinutes = Number(form.get('duration') ?? 30)
    if (!date || !time) return

    setBusy(true)
    setError(null)
    try {
      await scheduleLiveSession({ scheduledAt: new Date(`${date}T${time}`).toISOString(), durationMinutes })
      e.currentTarget.reset()
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t schedule that live class.')
    } finally {
      setBusy(false)
    }
  }

  const cancel = async (id: string) => {
    setCancelingId(id)
    try {
      await cancelLiveSession(id)
      load()
    } catch {
      // Leave the list as-is; the teacher can just try again.
    } finally {
      setCancelingId(null)
    }
  }

  const upcoming = sessions?.filter((s) => s.status === 'SCHEDULED') ?? []

  return (
    <section className="mt-5 rounded-[26px] bg-white p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream"><Video className="size-5" strokeWidth={2.5} /></span>
        <div>
          <h2 className="font-display text-xl font-bold">Live classes</h2>
          <p className="text-[13px] font-bold text-muted">Schedule a video session — students can join from a few minutes before it starts.</p>
        </div>
      </div>

      <form onSubmit={schedule} className="mt-5 flex flex-wrap items-end gap-3">
        <label className="text-[12px] font-extrabold text-muted">
          Date
          <input type="date" name="date" required className="mt-1 block rounded-xl border-2 border-cream bg-cream px-3 py-2 text-[14px] font-bold text-navy outline-none focus:border-navy" />
        </label>
        <label className="text-[12px] font-extrabold text-muted">
          Time
          <input type="time" name="time" required className="mt-1 block rounded-xl border-2 border-cream bg-cream px-3 py-2 text-[14px] font-bold text-navy outline-none focus:border-navy" />
        </label>
        <label className="text-[12px] font-extrabold text-muted">
          Duration (min)
          <input type="number" name="duration" defaultValue={30} min={10} max={120} required className="mt-1 block w-24 rounded-xl border-2 border-cream bg-cream px-3 py-2 text-[14px] font-bold text-navy outline-none focus:border-navy" />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="flex items-center gap-2 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
        >
          {busy && <Loader2 className="size-3.5 animate-spin" />} Schedule
        </button>
      </form>

      {error && (
        <div role="alert" className="mt-3 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
          {error}
        </div>
      )}

      {upcoming.length > 0 && (
        <ul className="mt-5 space-y-2">
          {upcoming.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3.5">
              <p className="text-[13px] font-extrabold">
                {new Date(s.scheduledAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · {s.durationMinutes} min
              </p>
              <button
                onClick={() => cancel(s.id)}
                disabled={cancelingId === s.id}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[12px] font-extrabold text-tomato transition-colors duration-150 hover:bg-tomato/10 disabled:opacity-60"
              >
                {cancelingId === s.id ? <Loader2 className="size-3.5 animate-spin" /> : <X className="size-3.5" />} Cancel
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
