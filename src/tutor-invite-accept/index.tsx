import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { AuthShell, Divider, Field } from '../shared/brighttwig/AuthShell'
import { ArrowChip, IMG } from '../shared/brighttwig/ui'

export type AcceptTutorInviteValues = { name: string; password: string; classroomName: string; classLevel: number }

type Props = {
  busy?: boolean
  errorMessage?: string
  onSubmit?: (values: AcceptTutorInviteValues) => void
  onHome?: () => void
}

export default function TutorInviteAccept({ busy, errorMessage, onSubmit, onHome }: Props) {
  const [picked, setPicked] = useState(1)

  return (
    <AuthShell
      onHome={onHome}
      photo={IMG.focus}
      accent="bg-tomato text-white"
      quote="Running live coding sessions for kids at home, with real classroom tools built in."
      author="A BrightTwig tutor"
    >
      <h1 className="font-display text-4xl font-bold tracking-tight">You're invited to tutor</h1>
      <p className="mt-2 text-[15px] font-semibold text-muted">Set your name and password, then set up your home cohort.</p>

      <Divider />

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          onSubmit?.({
            name: String(form.get('name') ?? ''),
            password: String(form.get('password') ?? ''),
            classroomName: String(form.get('classroomName') ?? ''),
            classLevel: picked,
          })
        }}
      >
        <Field name="name" label="Your name" placeholder="Mr. Daniel" error={errorMessage} required />
        <Field name="password" label="Password" type="password" placeholder="At least 8 characters" hint="At least 8 characters." required />

        <div className="rounded-[22px] bg-white p-4">
          <Field name="classroomName" label="Cohort name" placeholder="Saturday Coding Club" required />
          <p className="mt-4 text-[13px] font-extrabold">Which class is it for?</p>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {CLASSES.map((c, i) => {
              const on = picked === i + 1
              return (
                <button
                  type="button"
                  key={c.label}
                  onClick={() => setPicked(i + 1)}
                  aria-pressed={on}
                  className={`flex flex-col items-center rounded-2xl border-2 py-2 transition-colors duration-150 ${on ? `${c.bg} border-transparent ${c.text}` : 'border-cream bg-cream text-navy hover:border-navy/15'}`}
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
          className="flex w-full items-center justify-between rounded-full bg-tomato py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
        >
          {busy ? 'Setting up…' : 'Accept invite'}
          {busy ? (
            <span className="grid size-7 place-items-center rounded-full bg-white text-tomato"><Loader2 className="size-3.5 animate-spin" /></span>
          ) : (
            <ArrowChip className="size-7 bg-white text-tomato" />
          )}
        </button>
        <p className="text-center text-[12px] font-bold text-muted">You'll get a code to share with parents.</p>
      </form>
    </AuthShell>
  )
}

const CLASSES = [
  { label: 'Tiny Explorers', age: '5–6', bg: 'bg-tomato', text: 'text-white' },
  { label: 'Star Seekers', age: '6–7', bg: 'bg-sun', text: 'text-navy' },
  { label: 'Curious Inventors', age: '7–8', bg: 'bg-leaf', text: 'text-white' },
  { label: 'Bold Adventurers', age: '8–9', bg: 'bg-sky', text: 'text-white' },
  { label: 'Future Makers', age: '9–10', bg: 'bg-navy', text: 'text-white' },
]
