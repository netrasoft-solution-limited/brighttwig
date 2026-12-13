import React, { useEffect, useState } from 'react'
import { Check, Clock, Loader2, X } from 'lucide-react'

import { getAttendance, markAttendance, todayUtc, type AttendanceRosterEntry, type AttendanceStatus } from '../lib/attendance'
import { ApiError } from '../lib/api'

type Props = {
  onBack?: () => void
}

const STATUS_OPTIONS: { value: AttendanceStatus; label: string; icon: typeof Check; on: string }[] = [
  { value: 'PRESENT', label: 'Present', icon: Check, on: 'bg-leaf text-white' },
  { value: 'LATE', label: 'Late', icon: Clock, on: 'bg-sun text-navy' },
  { value: 'ABSENT', label: 'Absent', icon: X, on: 'bg-tomato text-white' },
]

export default function TeacherAttendance({ onBack }: Props) {
  const [date, setDate] = useState(todayUtc)
  const [roster, setRoster] = useState<AttendanceRosterEntry[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)

  useEffect(() => {
    setRoster(null)
    setError(null)
    getAttendance(date)
      .then(setRoster)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load attendance.'))
  }, [date])

  const setStatus = async (childId: string, status: AttendanceStatus) => {
    setSavingId(childId)
    setError(null)
    // Optimistic: reflect the change immediately, then reconcile with the server's response.
    setRoster((r) => r?.map((c) => (c.id === childId ? { ...c, status } : c)) ?? r)
    try {
      const updated = await markAttendance(date, [{ childId, status }])
      setRoster(updated)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that. Try again.')
      getAttendance(date).then(setRoster).catch(() => undefined)
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <main className="mx-auto max-w-[720px] px-5 py-10 sm:px-10">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back to classroom
        </button>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight">Attendance</h1>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy"
          />
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        <section className="mt-5 rounded-[26px] bg-white p-6">
          {!roster ? (
            <p className="text-[14px] font-semibold text-muted">Loading…</p>
          ) : roster.length === 0 ? (
            <p className="text-[14px] font-semibold text-muted">No students enrolled yet.</p>
          ) : (
            <ul className="divide-y divide-cream">
              {roster.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-cream text-[13px] font-extrabold text-muted">
                      {c.avatarUrl ? <img src={c.avatarUrl} alt="" className="size-full object-cover" /> : c.name.slice(0, 1).toUpperCase()}
                    </span>
                    <p className="text-[14px] font-extrabold">{c.name}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {savingId === c.id && <Loader2 className="size-3.5 animate-spin text-muted" />}
                    {STATUS_OPTIONS.map(({ value, label, icon: Icon, on }) => {
                      const active = c.status === value
                      return (
                        <button
                          key={value}
                          onClick={() => setStatus(c.id, value)}
                          aria-pressed={active}
                          className={`flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-extrabold transition-colors duration-150 ${active ? on : 'bg-cream text-muted hover:bg-sun-soft'}`}
                        >
                          <Icon className="size-3.5" /> {label}
                        </button>
                      )
                    })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}
