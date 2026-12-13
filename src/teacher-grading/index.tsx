import React, { useEffect, useState } from 'react'
import { ClipboardCheck, Loader2, Plus } from 'lucide-react'

import { createAssessment, getAssessments, getGrades, recordGrades, type Assessment, type GradeRosterEntry } from '../lib/grading'
import { ApiError } from '../lib/api'

type Props = {
  onBack?: () => void
}

export default function TeacherGrading({ onBack }: Props) {
  const [assessments, setAssessments] = useState<Assessment[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)

  const load = () => {
    getAssessments()
      .then(setAssessments)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load assessments.'))
  }

  useEffect(load, [])

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <main className="mx-auto max-w-[720px] px-5 py-10 sm:px-10">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back to classroom
        </button>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight">Grading</h1>
          <button
            onClick={() => setNewOpen((v) => !v)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90"
          >
            <Plus className="size-3.5" strokeWidth={3} /> New assessment
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {newOpen && (
          <NewAssessmentForm
            onCreated={() => {
              setNewOpen(false)
              load()
            }}
          />
        )}

        <section className="mt-5 rounded-[26px] bg-white p-6">
          {!assessments ? (
            <p className="text-[14px] font-semibold text-muted">Loading…</p>
          ) : assessments.length === 0 ? (
            <p className="text-[14px] font-semibold text-muted">No assessments yet. Create one to start recording grades.</p>
          ) : (
            <div className="space-y-3">
              {assessments.map((a) => (
                <AssessmentCard
                  key={a.id}
                  assessment={a}
                  open={openId === a.id}
                  onToggle={() => setOpenId((id) => (id === a.id ? null : a.id))}
                  onGraded={load}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

const SUBJECTS = ['Maths', 'Reading', 'Science', 'Art', 'Geography', 'Coding', 'Robotics', 'Projects', 'Communication']

function NewAssessmentForm({ onCreated }: { onCreated: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const subject = String(form.get('subject') ?? '').trim()
    const maxScore = Number(form.get('maxScore'))
    const date = String(form.get('date') ?? '')
    if (!title || !subject || !date) return
    setBusy(true)
    setError(null)
    try {
      await createAssessment({ title, subject, maxScore, date: new Date(date).toISOString() })
      onCreated()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t create that assessment.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="title"
          placeholder="Mid-term Maths Test"
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
        />
        <select
          name="subject"
          defaultValue=""
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-3 py-2.5 text-[13px] font-bold text-navy outline-none focus:border-navy"
        >
          <option value="" disabled>
            Subject
          </option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          name="maxScore"
          type="number"
          min={1}
          max={1000}
          defaultValue={100}
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none focus:border-navy"
        />
        <input
          name="date"
          type="date"
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="mt-3 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
      >
        {busy && <Loader2 className="size-3.5 animate-spin" />} Create
      </button>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
    </form>
  )
}

function AssessmentCard({
  assessment,
  open,
  onToggle,
  onGraded,
}: {
  assessment: Assessment
  open: boolean
  onToggle: () => void
  onGraded: () => void
}) {
  const [roster, setRoster] = useState<GradeRosterEntry[] | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && !roster) getGrades(assessment.id).then(setRoster).catch(() => undefined)
  }, [open, assessment.id, roster])

  const save = async (childId: string, scoreInput: string, commentInput: string) => {
    const score = Number(scoreInput)
    if (!Number.isFinite(score)) return
    setSavingId(childId)
    setError(null)
    try {
      const updated = await recordGrades(assessment.id, [{ childId, score, comment: commentInput.trim() || undefined }])
      setRoster(updated)
      onGraded()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that. Try again.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="rounded-2xl bg-cream p-4">
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-3 text-left">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white"><ClipboardCheck className="size-4" /></span>
          <div>
            <p className="text-[14px] font-extrabold">{assessment.title}</p>
            <p className="text-[12px] font-bold text-muted">
              {assessment.subject} · out of {assessment.maxScore} · {new Date(assessment.date).toLocaleDateString()} · {assessment.gradedCount} graded
            </p>
          </div>
        </div>
      </button>

      {open && (
        <div className="mt-4 space-y-3 border-t border-navy/10 pt-4">
          {error && <p className="text-[12px] font-bold text-tomato">{error}</p>}
          {!roster ? (
            <p className="text-[13px] font-semibold text-muted">Loading…</p>
          ) : roster.length === 0 ? (
            <p className="text-[13px] font-semibold text-muted">No students enrolled yet.</p>
          ) : (
            roster.map((c) => (
              <GradeRow key={c.id} entry={c} maxScore={assessment.maxScore} busy={savingId === c.id} onSave={(score, comment) => save(c.id, score, comment)} />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function GradeRow({
  entry,
  maxScore,
  busy,
  onSave,
}: {
  entry: GradeRosterEntry
  maxScore: number
  busy: boolean
  onSave: (score: string, comment: string) => void
}) {
  const [score, setScore] = useState(entry.score?.toString() ?? '')
  const [comment, setComment] = useState(entry.comment ?? '')

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3">
      <p className="min-w-0 flex-1 text-[13px] font-extrabold">{entry.name}</p>
      <input
        value={score}
        onChange={(e) => setScore(e.target.value)}
        type="number"
        min={0}
        max={maxScore}
        placeholder={`/ ${maxScore}`}
        className="w-20 rounded-xl border-2 border-transparent bg-cream px-2.5 py-1.5 text-[13px] font-bold text-navy outline-none focus:border-navy"
      />
      <input
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Comment (optional)"
        className="min-w-0 flex-1 rounded-xl border-2 border-transparent bg-cream px-2.5 py-1.5 text-[13px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
      />
      <button
        onClick={() => onSave(score, comment)}
        disabled={busy || score === ''}
        className="whitespace-nowrap rounded-full bg-navy px-3 py-1.5 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : 'Save'}
      </button>
    </div>
  )
}
