import React, { useEffect, useState } from 'react'
import { Check, Copy, Flame, LogOut, TriangleAlert } from 'lucide-react'

import { Logo } from '../shared/brighttwig/ui'
import { getRoster, type Roster } from '../lib/classroom'
import { ApiError } from '../lib/api'

type Props = {
  teacherName: string
  onLogout?: () => void
}

export default function TeacherDashboard({ teacherName, onLogout }: Props) {
  const [roster, setRoster] = useState<Roster | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    getRoster()
      .then(setRoster)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load your classroom.'))
  }, [])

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
            <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[26px] bg-navy p-6 text-white sm:p-8">
              <div>
                <p className="text-[13px] font-bold text-white/70">Class {roster.classLevel}</p>
                <h2 className="mt-1 font-display text-2xl font-bold">{roster.name}</h2>
                <p className="mt-2 text-[14px] font-semibold text-white/80">Share this code with parents so they can link their child.</p>
              </div>
              <button
                onClick={copyCode}
                className="flex items-center gap-3 whitespace-nowrap rounded-full bg-sun py-2.5 pl-6 pr-2.5 text-[16px] font-extrabold tracking-[0.1em] text-navy transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]"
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
                      <div>
                        <p className="text-[14px] font-extrabold">{c.name}</p>
                        <p className="flex items-center gap-1.5 text-[12px] font-bold text-muted">
                          <Flame className="size-3.5 text-tomato" /> {c.streak}-day streak · {c.lessonsMastered} of {c.lessonsTotal} mastered
                        </p>
                      </div>
                      {c.needsSupport ? (
                        <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-tomato/10 px-3 py-1.5 text-[12px] font-extrabold text-tomato">
                          <TriangleAlert className="size-3.5" /> No activity this week
                        </span>
                      ) : (
                        <span className="whitespace-nowrap rounded-full bg-leaf/10 px-3 py-1.5 text-[12px] font-extrabold text-leaf">On track</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
