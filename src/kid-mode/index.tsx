import React, { useEffect, useState } from 'react'
import { Check, Delete, LogOut, Sparkles, Video } from 'lucide-react'

import { Logo } from '../shared/brighttwig/ui'
import LessonPlayer from '../lesson-player'
import LiveClassRoom from '../shared/brighttwig/LiveClassRoom'
import { verifyChildPin } from '../lib/children'
import { getLessons, type Lesson } from '../lib/lessons'
import { getLiveSessionsForChild, joinLiveSession, type ChildLiveSession } from '../lib/live-sessions'
import { ApiError } from '../lib/api'
import type { ChildSummary } from '../lib/auth'

type Props = {
  kids: ChildSummary[]
  onExit: () => void
}

type Step = { name: 'picker' } | { name: 'pin'; child: ChildSummary } | { name: 'home'; child: ChildSummary }

/** A PIN-gated, single-child "kid mode": the child picks their own profile and enters their own PIN, then sees only their classes. */
export default function KidMode({ kids, onExit }: Props) {
  const [step, setStep] = useState<Step>({ name: 'picker' })

  if (step.name === 'picker') {
    return <KidPicker kids={kids} onExit={onExit} onPick={(child) => setStep({ name: 'pin', child })} />
  }

  if (step.name === 'pin') {
    return (
      <PinPad
        child={step.child}
        onBack={() => setStep({ name: 'picker' })}
        onUnlocked={() => setStep({ name: 'home', child: step.child })}
      />
    )
  }

  return <KidHome child={step.child} onExit={() => setStep({ name: 'picker' })} />
}

function KidPicker({ kids, onExit, onPick }: { kids: ChildSummary[]; onExit: () => void; onPick: (child: ChildSummary) => void }) {
  const [noPinChild, setNoPinChild] = useState<ChildSummary | null>(null)

  return (
    <div className="grid min-h-full place-items-center bg-cream px-5 py-10 font-sans text-navy antialiased">
      <div className="w-full max-w-[520px] text-center">
        <Logo />
        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight">Who's learning today?</h1>
        <p className="mt-2 text-[14px] font-bold text-muted">Pick your name, then enter your PIN.</p>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {kids.map((k) => (
            <button
              key={k.id}
              onClick={() => (k.hasPin ? onPick(k) : setNoPinChild(k))}
              className="flex flex-col items-center gap-3 rounded-[26px] bg-white p-5 transition-transform duration-150 hover:-translate-y-1"
            >
              <span className="grid size-16 place-items-center overflow-hidden rounded-full bg-cream text-2xl font-extrabold text-muted">
                {k.avatarUrl ? <img src={k.avatarUrl} alt="" className="size-full object-cover" /> : k.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-[14px] font-extrabold">{k.name}</span>
            </button>
          ))}
        </div>

        {noPinChild && (
          <div role="alert" className="mt-6 rounded-2xl bg-sun-soft px-4 py-3 text-[13px] font-bold text-[#6b4d00]">
            Ask a grown-up to set up a PIN for {noPinChild.name} first, in Settings.
          </div>
        )}

        <button onClick={onExit} className="mt-8 text-[13px] font-bold text-muted hover:text-navy">
          ← Back to the parent dashboard
        </button>
      </div>
    </div>
  )
}

function PinPad({ child, onBack, onUnlocked }: { child: ChildSummary; onBack: () => void; onUnlocked: () => void }) {
  const [digits, setDigits] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (pin: string) => {
    setBusy(true)
    setError(null)
    try {
      await verifyChildPin(child.id, pin)
      onUnlocked()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'That PIN doesn’t match.')
      setDigits('')
    } finally {
      setBusy(false)
    }
  }

  const press = (d: string) => {
    if (busy || digits.length >= 4) return
    const next = digits + d
    setDigits(next)
    if (next.length === 4) submit(next)
  }

  return (
    <div className="grid min-h-full place-items-center bg-cream px-5 py-10 font-sans text-navy antialiased">
      <div className="w-full max-w-[360px] text-center">
        <span className="mx-auto grid size-16 place-items-center overflow-hidden rounded-full bg-white text-2xl font-extrabold text-muted">
          {child.avatarUrl ? <img src={child.avatarUrl} alt="" className="size-full object-cover" /> : child.name.slice(0, 1).toUpperCase()}
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold">Hi {child.name}!</h1>
        <p className="mt-1 text-[13px] font-bold text-muted">Enter your 4-digit PIN</p>

        <div className="mt-6 flex justify-center gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className={`size-4 rounded-full ${i < digits.length ? 'bg-navy' : 'bg-white'}`} />
          ))}
        </div>

        {error && <p role="alert" className="mt-3 text-[13px] font-bold text-tomato">{error}</p>}

        <div className="mt-6 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              onClick={() => press(d)}
              disabled={busy}
              className="rounded-2xl bg-white py-4 text-xl font-extrabold transition-colors duration-150 hover:bg-sun-soft disabled:opacity-60"
            >
              {d}
            </button>
          ))}
          <button onClick={onBack} className="rounded-2xl bg-white py-4 text-[12px] font-extrabold text-muted hover:bg-sun-soft">
            Back
          </button>
          <button onClick={() => press('0')} disabled={busy} className="rounded-2xl bg-white py-4 text-xl font-extrabold transition-colors duration-150 hover:bg-sun-soft disabled:opacity-60">
            0
          </button>
          <button
            onClick={() => setDigits(digits.slice(0, -1))}
            disabled={busy}
            className="grid place-items-center rounded-2xl bg-white py-4 hover:bg-sun-soft disabled:opacity-60"
          >
            <Delete className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function KidHome({ child, onExit }: { child: ChildSummary; onExit: () => void }) {
  const [lessons, setLessons] = useState<Lesson[] | null>(null)
  const [liveSessions, setLiveSessions] = useState<ChildLiveSession[]>([])
  const [openLesson, setOpenLesson] = useState<Lesson | null>(null)
  const [activeRoom, setActiveRoom] = useState<string | null>(null)
  const [joiningId, setJoiningId] = useState<string | null>(null)

  const loadLessons = () => getLessons(child.id).then(setLessons).catch(() => undefined)
  const loadLiveSessions = () => getLiveSessionsForChild(child.id).then(setLiveSessions).catch(() => undefined)

  useEffect(() => {
    loadLessons()
    loadLiveSessions()
    const interval = setInterval(loadLiveSessions, 60_000)
    return () => clearInterval(interval)
  }, [child.id])

  const join = async (sessionId: string) => {
    setJoiningId(sessionId)
    try {
      const { roomName } = await joinLiveSession(child.id, sessionId)
      setActiveRoom(roomName)
    } catch {
      loadLiveSessions()
    } finally {
      setJoiningId(null)
    }
  }

  if (activeRoom) {
    return (
      <LiveClassRoom
        roomName={activeRoom}
        displayName={child.name}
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
        childId={child.id}
        childName={child.name}
        onBack={() => setOpenLesson(null)}
        onDone={() => {
          setOpenLesson(null)
          loadLessons()
        }}
      />
    )
  }

  return (
    <div className="min-h-full bg-cream px-5 py-8 font-sans text-navy antialiased sm:px-8">
      <div className="mx-auto max-w-[640px]">
        <header className="flex items-center justify-between">
          <Logo />
          <button onClick={onExit} className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft">
            <LogOut className="size-3.5" strokeWidth={3} /> Done for today
          </button>
        </header>

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight">Hi {child.name}!</h1>

        {liveSessions.length > 0 && (
          <section className="mt-5 rounded-[26px] bg-navy p-6 text-white">
            <div className="flex items-center gap-2">
              <Video className="size-5" />
              <h2 className="font-display text-lg font-bold">Live classes</h2>
            </div>
            <ul className="mt-3 space-y-2">
              {liveSessions.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/10 p-3.5">
                  <p className="text-[13px] font-extrabold">
                    {new Date(s.scheduledAt).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}
                  </p>
                  {s.joinableNow ? (
                    <button
                      onClick={() => join(s.id)}
                      disabled={joiningId === s.id}
                      className="whitespace-nowrap rounded-full bg-sun px-4 py-2 text-[12px] font-extrabold text-navy disabled:opacity-60"
                    >
                      Join now
                    </button>
                  ) : (
                    <span className="whitespace-nowrap text-[12px] font-bold text-white/70">Not open yet</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <h2 className="mt-6 font-display text-xl font-bold">Your lessons</h2>
        {!lessons && <p className="mt-3 text-[14px] font-semibold text-muted">Loading…</p>}
        {lessons && (
          <ul className="mt-3 space-y-2.5">
            {lessons.map((l) => (
              <li key={l.id}>
                <button
                  onClick={() => setOpenLesson(l)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left transition-transform duration-150 hover:-translate-y-px"
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full ${l.mastered ? 'bg-leaf text-white' : l.completed ? 'bg-sun-soft text-[#c98a00]' : 'bg-cream text-faded'}`}>
                    {l.completed ? <Check className="size-4" strokeWidth={3.5} /> : <Sparkles className="size-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-extrabold">{l.title}</p>
                    <p className="text-[12px] font-bold text-muted">{l.subject} · {l.minutes} min</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
