import React, { useState } from 'react'
import { Lightbulb, Loader2 } from 'lucide-react'

import { ArrowChip } from '../shared/brighttwig/ui'
import { completeLesson, type Lesson } from '../lib/lessons'
import { ApiError } from '../lib/api'

type Props = {
  lesson: Lesson
  childId: string
  childName: string
  onBack?: () => void
  onDone?: () => void
}

/** The guided task a child works through for one lesson: a prompt, an optional hint, then a self-check. */
export default function LessonPlayer({ lesson, childId, childName, onBack, onDone }: Props) {
  const [showHint, setShowHint] = useState(false)
  const [busy, setBusy] = useState<'attempted' | 'mastered' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const finish = async (mastered: boolean) => {
    setBusy(mastered ? 'mastered' : 'attempted')
    setError(null)
    try {
      await completeLesson(childId, lesson.id, mastered)
      onDone?.()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that. Try again.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="grid min-h-full place-items-center bg-cream px-5 py-10 font-sans text-navy antialiased">
      <div className="w-full max-w-[560px]">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back to classes
        </button>

        <div className="mt-4 rounded-[26px] bg-white p-7 sm:p-8">
          <p className="text-[13px] font-bold text-muted">{lesson.subject} · {lesson.minutes} min</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{lesson.title}</h1>

          <div className="mt-6 rounded-2xl bg-cream p-5">
            <p className="text-[13px] font-extrabold text-muted">For {childName}</p>
            <p className="mt-2 text-[16px] font-semibold leading-relaxed">{lesson.prompt}</p>
          </div>

          {showHint ? (
            <div className="mt-4 flex gap-3 rounded-2xl bg-sun-soft p-5">
              <Lightbulb className="size-5 shrink-0 text-[#c98a00]" />
              <p className="text-[14px] font-semibold leading-relaxed text-[#6b4d00]">{lesson.hint}</p>
            </div>
          ) : (
            <button
              onClick={() => setShowHint(true)}
              className="mt-4 flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
            >
              <Lightbulb className="size-4" /> Need a hint?
            </button>
          )}

          {error && (
            <div role="alert" className="mt-4 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
              {error}
            </div>
          )}

          <p className="mt-7 text-[13px] font-extrabold">How did it go?</p>
          <div className="mt-2.5 flex flex-wrap gap-3">
            <button
              disabled={busy !== null}
              onClick={() => finish(false)}
              className="flex items-center gap-2 whitespace-nowrap rounded-full bg-cream px-4 py-2.5 text-[14px] font-extrabold transition-colors duration-150 hover:bg-sun-soft disabled:opacity-60"
            >
              {busy === 'attempted' && <Loader2 className="size-3.5 animate-spin" />} We tried it
            </button>
            <button
              disabled={busy !== null}
              onClick={() => finish(true)}
              className="flex items-center gap-2 whitespace-nowrap rounded-full bg-leaf px-4 py-2.5 text-[14px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-60"
            >
              {busy === 'mastered' ? <Loader2 className="size-3.5 animate-spin" /> : <ArrowChip className="size-6 bg-white text-leaf" />}
              {childName} has got this!
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
