import React, { useEffect, useState } from 'react'
import { Loader2, Plus, Trash2 } from 'lucide-react'

import { createSlot, deleteSlot, getTeacherTimetable, minutesToClock, DAY_NAMES, type TimetableSlot } from '../lib/timetable'
import { ApiError } from '../lib/api'

type Props = {
  onBack?: () => void
}

const SUBJECTS = ['Maths', 'Reading', 'Science', 'Art', 'Geography', 'Coding', 'Robotics', 'Projects', 'Communication']

export default function TeacherTimetable({ onBack }: Props) {
  const [slots, setSlots] = useState<TimetableSlot[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = () => {
    getTeacherTimetable()
      .then(setSlots)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load the timetable.'))
  }

  useEffect(load, [])

  const remove = async (id: string) => {
    setDeletingId(id)
    try {
      await deleteSlot(id)
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t remove that. Try again.')
    } finally {
      setDeletingId(null)
    }
  }

  const byDay = new Map<number, TimetableSlot[]>()
  for (const s of slots ?? []) {
    byDay.set(s.dayOfWeek, [...(byDay.get(s.dayOfWeek) ?? []), s])
  }

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <main className="mx-auto max-w-[720px] px-5 py-10 sm:px-10">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back to classroom
        </button>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight">Timetable</h1>
          <button
            onClick={() => setNewOpen((v) => !v)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90"
          >
            <Plus className="size-3.5" strokeWidth={3} /> New slot
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {newOpen && (
          <NewSlotForm
            onCreated={() => {
              setNewOpen(false)
              load()
            }}
          />
        )}

        <section className="mt-5 space-y-3">
          {!slots ? (
            <div className="rounded-[26px] bg-white p-6">
              <p className="text-[14px] font-semibold text-muted">Loading…</p>
            </div>
          ) : slots.length === 0 ? (
            <div className="rounded-[26px] bg-white p-6">
              <p className="text-[14px] font-semibold text-muted">No slots yet. Add one to build the week.</p>
            </div>
          ) : (
            DAY_NAMES.map((name, day) => {
              const daySlots = byDay.get(day)
              if (!daySlots?.length) return null
              return (
                <div key={day} className="rounded-[26px] bg-white p-6">
                  <h2 className="font-display text-lg font-bold">{name}</h2>
                  <ul className="mt-3 space-y-2">
                    {daySlots.map((s) => (
                      <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-3.5">
                        <div>
                          <p className="text-[14px] font-extrabold">
                            {minutesToClock(s.startMinute)} – {minutesToClock(s.endMinute)}
                            {s.subject ? ` · ${s.subject}` : ''}
                          </p>
                          {s.room && <p className="text-[12px] font-bold text-muted">{s.room}</p>}
                        </div>
                        <button
                          onClick={() => remove(s.id)}
                          disabled={deletingId === s.id}
                          className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-tomato transition-colors duration-150 hover:bg-tomato/10 disabled:opacity-60"
                          aria-label="Remove"
                        >
                          {deletingId === s.id ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })
          )}
        </section>
      </main>
    </div>
  )
}

function NewSlotForm({ onCreated }: { onCreated: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const dayOfWeek = Number(form.get('dayOfWeek'))
    const subject = String(form.get('subject') ?? '').trim()
    const room = String(form.get('room') ?? '').trim()
    const startTime = String(form.get('startTime') ?? '')
    const endTime = String(form.get('endTime') ?? '')
    const [sh, sm] = startTime.split(':').map(Number)
    const [eh, em] = endTime.split(':').map(Number)
    if (!startTime || !endTime) return
    const startMinute = sh * 60 + sm
    const endMinute = eh * 60 + em
    if (endMinute <= startMinute) {
      setError('End time must be after start time.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await createSlot({ dayOfWeek, startMinute, endMinute, subject: subject || undefined, room: room || undefined })
      onCreated()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t create that slot.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          name="dayOfWeek"
          defaultValue="1"
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-3 py-2.5 text-[13px] font-bold text-navy outline-none focus:border-navy"
        >
          {DAY_NAMES.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <select
          name="subject"
          defaultValue=""
          className="rounded-2xl border-2 border-transparent bg-cream px-3 py-2.5 text-[13px] font-bold text-navy outline-none focus:border-navy"
        >
          <option value="">No subject</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          name="startTime"
          type="time"
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy"
        />
        <input
          name="endTime"
          type="time"
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy"
        />
        <input
          name="room"
          placeholder="Room (optional)"
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy sm:col-span-2"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="mt-3 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
      >
        {busy && <Loader2 className="size-3.5 animate-spin" />} Add slot
      </button>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
    </form>
  )
}
