import React from 'react'
import { BookOpen, Calculator, Code2, FlaskConical } from 'lucide-react'
import type { ClassInfo } from '../index'

/** The primary panel: how this week is going, against the weekly goal. */
export function WeekPanel({
  childName,
  cls,
  fresh,
  onViewReport,
}: {
  childName: string
  cls: ClassInfo
  fresh: boolean
  onViewReport?: () => void
}) {
  const minutes = fresh ? 0 : 98
  const goal = 125
  const pct = Math.min(100, Math.round((minutes / goal) * 100))

  return (
    <section className="rounded-[26px] bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">This week with {childName}</h2>
          <p className="mt-1 text-[14px] font-bold text-muted">Class {cls.n} · {cls.name}</p>
        </div>
        <button onClick={onViewReport} className="whitespace-nowrap rounded-full bg-cream px-4 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft">
          Full report
        </button>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
        <div className="flex items-center gap-5">
          <div className="relative size-32 shrink-0">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-cream)" strokeWidth="14" />
              <circle
                cx="60" cy="60" r="50" fill="none" stroke="var(--color-sun)" strokeWidth="14" strokeLinecap="round"
                strokeDasharray={`${(pct / 100) * 314} 314`}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-display text-3xl font-bold leading-none">{minutes}</p>
                <p className="text-[11px] font-extrabold text-muted">of {goal} min</p>
              </div>
            </div>
          </div>
          <div className="md:hidden xl:block">
            <p className="text-[14px] font-extrabold">{fresh ? 'Goal set for the week' : `${goal - minutes} min to go`}</p>
            <p className="mt-1 max-w-[150px] text-[12px] font-bold text-muted">
              {fresh ? '25 minutes a day, five days a week.' : 'About one more lesson hits the weekly goal.'}
            </p>
          </div>
        </div>

        <ul className="space-y-4">
          {SUBJECTS.map(({ icon: Icon, label, pct: p, color, note }) => (
            <li key={label} className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream"><Icon className="size-4" strokeWidth={2.5} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3 text-[13px] font-extrabold">
                  <span>{label}</span>
                  <span className="truncate text-muted">{fresh ? 'Not started' : note}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-cream">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${fresh ? 0 : p}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 grid grid-cols-7 gap-2">
        {DAYS.map((d, i) => {
          const done = !fresh && i < 4
          const today = i === 3
          return (
            <div key={d} className="text-center">
              <div
                className={`mx-auto h-16 rounded-2xl ${done ? 'bg-sun' : 'bg-cream'} ${today ? 'ring-2 ring-navy ring-offset-2' : ''}`}
                style={done ? { opacity: 0.55 + (MIN[i] / 35) * 0.45 } : undefined}
              />
              <p className={`mt-1.5 text-[11px] font-extrabold ${today ? 'text-navy' : 'text-muted'}`}>{d}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

const SUBJECTS = [
  { icon: BookOpen, label: 'Reading', pct: 82, color: 'bg-tomato', note: 'Chapter books' },
  { icon: Calculator, label: 'Maths', pct: 64, color: 'bg-leaf', note: '7× table next' },
  { icon: FlaskConical, label: 'Science', pct: 90, color: 'bg-sky', note: 'Simple machines' },
  { icon: Code2, label: 'Coding', pct: 38, color: 'bg-navy', note: 'Loops' },
]

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MIN = [22, 30, 18, 28, 0, 0, 0]
