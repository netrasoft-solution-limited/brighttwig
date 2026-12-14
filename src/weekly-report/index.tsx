import React, { useEffect, useState } from 'react'
import { BookOpen, Check, Clock, Flame, Loader2, X } from 'lucide-react'

import { Sidebar } from '../gbvo3Zdnjw8ooqcraDBbhb.screen/components/Sidebar'
import { CLASS_INFO } from '../gbvo3Zdnjw8ooqcraDBbhb.screen/index'
import { completeLesson, getWeeklyReport, type WeeklyReport as Report } from '../lib/lessons'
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
  onViewReportCard?: () => void
}

export default function WeeklyReport({
  childId,
  childName,
  childClass,
  kids,
  onNavigate,
  onSelectChild,
  onAddChild,
  onAvatarUploaded,
  onLogout,
  onViewReportCard,
}: Props) {
  const cls = CLASS_INFO[childClass - 1] ?? CLASS_INFO[2]
  const [report, setReport] = useState<Report | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [markingId, setMarkingId] = useState<string | null>(null)

  const load = () => {
    setError(null)
    setReport(null)
    getWeeklyReport(childId)
      .then(setReport)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load the weekly report.'))
  }

  useEffect(load, [childId])

  const mark = async (lessonId: string, mastered: boolean) => {
    setMarkingId(lessonId)
    try {
      await completeLesson(childId, lessonId, mastered)
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that. Try again.')
    } finally {
      setMarkingId(null)
    }
  }

  return (
    <div className="flex min-h-full bg-cream font-sans text-navy antialiased lg:h-screen">
      <Sidebar
        kids={kids}
        selectedChildId={childId}
        onSelectChild={onSelectChild}
        onAddChild={onAddChild}
        onAvatarUploaded={onAvatarUploaded}
        active="reports"
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="min-w-0 flex-1 px-5 pb-28 pt-6 sm:px-8 lg:overflow-y-auto lg:px-10 lg:pb-12 lg:pt-8">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <button onClick={() => onNavigate?.('home')} className="text-[13px] font-bold text-muted hover:text-navy">
              ← Back to dashboard
            </button>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">This week with {childName}</h1>
            <p className="mt-1 text-[14px] font-bold text-muted">Class {cls.n} · {cls.name}</p>
          </div>
          <button
            onClick={onViewReportCard}
            className="whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
          >
            Full report card →
          </button>
        </header>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {!report && !error && (
          <div className="mt-10 flex items-center gap-2 text-[14px] font-bold text-muted">
            <Loader2 className="size-4 animate-spin" /> Loading…
          </div>
        )}

        {report && (
          <>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              <section className="rounded-[26px] bg-white p-6">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-muted">
                  <Flame className="size-4 text-tomato" /> Streak
                </p>
                <p className="mt-2 font-display text-3xl font-bold">{report.streak} {report.streak === 1 ? 'day' : 'days'}</p>
              </section>
              <section className="rounded-[26px] bg-white p-6">
                <p className="text-[13px] font-bold text-muted">Minutes this week</p>
                <p className="mt-2 font-display text-3xl font-bold">{report.totalMinutes}</p>
              </section>
              <section className="rounded-[26px] bg-white p-6">
                <p className="text-[13px] font-bold text-muted">Lessons finished</p>
                <p className="mt-2 font-display text-3xl font-bold">{report.completed.length}</p>
              </section>
            </div>

            {report.attendance.present + report.attendance.absent + report.attendance.late > 0 && (
              <section className="mt-5 rounded-[26px] bg-white p-6">
                <h2 className="font-display text-xl font-bold">Attendance this week</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-leaf/10 px-3.5 py-2 text-[13px] font-extrabold text-leaf">
                    <Check className="size-4" strokeWidth={3} /> {report.attendance.present} present
                  </span>
                  <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-sun/20 px-3.5 py-2 text-[13px] font-extrabold text-[#92650a]">
                    <Clock className="size-4" /> {report.attendance.late} late
                  </span>
                  <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-tomato/10 px-3.5 py-2 text-[13px] font-extrabold text-tomato">
                    <X className="size-4" strokeWidth={3} /> {report.attendance.absent} absent
                  </span>
                </div>
              </section>
            )}

            <section className="mt-5 rounded-[26px] bg-white p-6">
              <h2 className="font-display text-xl font-bold">What {childName} learned this week</h2>
              {report.completed.length === 0 ? (
                <p className="mt-4 text-[14px] font-semibold text-muted">Nothing finished yet this week — mark a lesson done below once you start.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {report.completed.map((l) => (
                    <li key={l.id} className="flex items-center gap-3">
                      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${l.mastered ? 'bg-leaf text-white' : 'bg-sun-soft text-[#c98a00]'}`}>
                        <Check className="size-4" strokeWidth={3.5} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-extrabold">{l.title}</p>
                        <p className="text-[12px] font-bold text-muted">
                          {l.subject} · {l.minutes} min · {l.mastered ? 'Mastered' : 'Attempted'}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="mt-5 rounded-[26px] bg-white p-6">
              <h2 className="font-display text-xl font-bold">What to review next</h2>
              {report.toReview.length === 0 ? (
                <p className="mt-4 text-[14px] font-semibold text-muted">All caught up for Class {cls.n} for now.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {report.toReview.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white"><BookOpen className="size-4" strokeWidth={2.5} /></span>
                        <div>
                          <p className="text-[14px] font-extrabold">{l.title}</p>
                          <p className="text-[12px] font-bold text-muted">{l.subject}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          disabled={markingId === l.id}
                          onClick={() => mark(l.id, false)}
                          className="whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft disabled:opacity-60"
                        >
                          Mark attempted
                        </button>
                        <button
                          disabled={markingId === l.id}
                          onClick={() => mark(l.id, true)}
                          className="whitespace-nowrap rounded-full bg-leaf px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                        >
                          Mark mastered
                        </button>
                      </div>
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
