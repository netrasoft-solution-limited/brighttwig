import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { ArrowChip } from '../shared/brighttwig/ui'
import { addChild } from '../lib/children'
import { ApiError } from '../lib/api'
import type { ChildSummary } from '../lib/auth'

type Props = {
  onBack?: () => void
  onAdded?: (child: ChildSummary) => void
}

export default function AddChild({ onBack, onAdded }: Props) {
  const [picked, setPicked] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const name = String(new FormData(e.currentTarget).get('name') ?? '')
    setBusy(true)
    setError(null)
    try {
      const child = await addChild({ name, class: picked })
      onAdded?.(child)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t add that child. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-full place-items-center bg-cream px-5 py-10 font-sans text-navy antialiased">
      <div className="w-full max-w-[460px]">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back to dashboard
        </button>

        <div className="mt-4 rounded-[26px] bg-white p-7 sm:p-8">
          <h1 className="font-display text-3xl font-bold tracking-tight">Add a child</h1>
          <p className="mt-2 text-[15px] font-semibold text-muted">Up to 3 children can share this account.</p>

          {error && (
            <div role="alert" className="mt-4 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
              {error}
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label className="block">
              <span className="text-[13px] font-extrabold">Child's first name</span>
              <input
                name="name"
                placeholder="Aarav"
                required
                className="mt-1.5 w-full rounded-2xl border-2 border-transparent bg-cream px-4 py-3 text-[15px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
              />
            </label>

            <div className="rounded-[22px] bg-cream p-4">
              <p className="text-[13px] font-extrabold">Which class are they in?</p>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {CLASSES.map((c, i) => {
                  const on = picked === i + 1
                  return (
                    <button
                      type="button"
                      key={c.label}
                      onClick={() => setPicked(i + 1)}
                      aria-pressed={on}
                      className={`flex flex-col items-center rounded-2xl border-2 py-2 transition-colors duration-150 ${on ? `${c.bg} border-transparent ${c.text}` : 'border-white bg-white text-navy hover:border-navy/15'}`}
                    >
                      <span className="font-display text-xl font-bold leading-none">{i + 1}</span>
                      <span className="mt-1 text-[10px] font-extrabold opacity-80">{c.age}</span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 text-[12px] font-bold text-muted">{CLASSES[picked - 1]?.label}</p>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-between rounded-full bg-sun py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-navy transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
            >
              {busy ? 'Adding…' : 'Add child'}
              {busy ? (
                <span className="grid size-7 place-items-center rounded-full bg-navy text-white"><Loader2 className="size-3.5 animate-spin" /></span>
              ) : (
                <ArrowChip className="size-7 bg-navy text-white" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

const CLASSES = [
  { label: 'Tiny Explorers', age: '5–6', bg: 'bg-tomato', text: 'text-white' },
  { label: 'Star Seekers', age: '6–7', bg: 'bg-sun', text: 'text-navy' },
  { label: 'Curious Inventors', age: '7–8', bg: 'bg-leaf', text: 'text-white' },
  { label: 'Bold Adventurers', age: '8–9', bg: 'bg-sky', text: 'text-white' },
  { label: 'Future Makers', age: '9–10', bg: 'bg-navy', text: 'text-white' },
]
