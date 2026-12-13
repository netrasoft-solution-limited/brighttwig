import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { AuthShell, Divider, Field } from '../shared/brighttwig/AuthShell'
import { ArrowChip, IMG } from '../shared/brighttwig/ui'

export type TeacherSignUpValues = { name: string; email: string; password: string; classroomName: string; classLevel: number }

type Props = {
  busy?: boolean
  errorMessage?: string
  onSubmit?: (values: TeacherSignUpValues) => void
  onLogin?: () => void
  onHome?: () => void
  onSchool?: () => void
}

export default function TeacherSignUp({ busy, errorMessage, onSubmit, onLogin, onHome, onSchool }: Props) {
  const [picked, setPicked] = useState(1)

  return (
    <AuthShell
      onHome={onHome}
      photo={IMG.blocks}
      accent="bg-leaf text-white"
      quote="Seeing the whole class's progress in one place saves me hours every week."
      author="A BrightTwig classroom teacher"
    >
      <h1 className="font-display text-4xl font-bold tracking-tight">Set up your classroom</h1>
      <p className="mt-2 text-[15px] font-semibold text-muted">For teachers and schools — see every student's progress in one place.</p>

      <Divider />

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          onSubmit?.({
            name: String(form.get('name') ?? ''),
            email: String(form.get('email') ?? ''),
            password: String(form.get('password') ?? ''),
            classroomName: String(form.get('classroomName') ?? ''),
            classLevel: picked,
          })
        }}
      >
        <Field name="name" label="Your name" placeholder="Ms. Adaeze" required />
        <Field
          name="email"
          label="Email"
          type="email"
          placeholder="you@school.com"
          error={errorMessage}
          required
        />
        <Field name="password" label="Password" type="password" placeholder="At least 8 characters" hint="At least 8 characters." required />

        <div className="rounded-[22px] bg-white p-4">
          <Field name="classroomName" label="Classroom name" placeholder="Room 3B" required />
          <p className="mt-4 text-[13px] font-extrabold">Which class is it?</p>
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
          className="flex w-full items-center justify-between rounded-full bg-leaf py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
        >
          {busy ? 'Setting up…' : 'Create classroom'}
          {busy ? (
            <span className="grid size-7 place-items-center rounded-full bg-white text-leaf"><Loader2 className="size-3.5 animate-spin" /></span>
          ) : (
            <ArrowChip className="size-7 bg-white text-leaf" />
          )}
        </button>
        <p className="text-center text-[12px] font-bold text-muted">You'll get a code to share with parents.</p>
      </form>

      <p className="mt-8 text-center text-[14px] font-bold text-muted">
        Already have an account?{' '}
        <button onClick={onLogin} className="font-extrabold text-navy underline decoration-sun decoration-[3px] underline-offset-4">
          Log in
        </button>
      </p>
      <p className="mt-2 text-center text-[13px] font-bold text-muted">
        Running a whole school?{' '}
        <button onClick={onSchool} className="font-extrabold text-navy underline decoration-sky decoration-[3px] underline-offset-4">
          Set up a school account
        </button>
      </p>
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
