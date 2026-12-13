import React from 'react'
import { Loader2 } from 'lucide-react'

import { AuthShell, Divider, Field } from '../shared/brighttwig/AuthShell'
import { ArrowChip, IMG } from '../shared/brighttwig/ui'

export type SchoolSignUpValues = { schoolName: string; adminName: string; email: string; password: string }

type Props = {
  busy?: boolean
  errorMessage?: string
  onSubmit?: (values: SchoolSignUpValues) => void
  onLogin?: () => void
  onHome?: () => void
}

export default function SchoolSignUp({ busy, errorMessage, onSubmit, onLogin, onHome }: Props) {
  return (
    <AuthShell
      onHome={onHome}
      photo={IMG.focus}
      accent="bg-sky text-white"
      quote="Our students built their first working circuit in the first week."
      author="A BrightTwig partner school"
    >
      <h1 className="font-display text-4xl font-bold tracking-tight">Set up your school</h1>
      <p className="mt-2 text-[15px] font-semibold text-muted">Enroll your students into coding and tech classes, and invite your instructors.</p>

      <Divider />

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          onSubmit?.({
            schoolName: String(form.get('schoolName') ?? ''),
            adminName: String(form.get('adminName') ?? ''),
            email: String(form.get('email') ?? ''),
            password: String(form.get('password') ?? ''),
          })
        }}
      >
        <Field name="schoolName" label="School name" placeholder="Lekki Grammar School" required />
        <Field name="adminName" label="Your name" placeholder="Mrs. Okafor" required />
        <Field name="email" label="Email" type="email" placeholder="admin@school.com" error={errorMessage} required />
        <Field name="password" label="Password" type="password" placeholder="At least 8 characters" hint="At least 8 characters." required />

        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-between rounded-full bg-sky py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
        >
          {busy ? 'Setting up…' : 'Create school account'}
          {busy ? (
            <span className="grid size-7 place-items-center rounded-full bg-white text-sky"><Loader2 className="size-3.5 animate-spin" /></span>
          ) : (
            <ArrowChip className="size-7 bg-white text-sky" />
          )}
        </button>
        <p className="text-center text-[12px] font-bold text-muted">You'll set up classrooms and invite instructors next.</p>
      </form>

      <p className="mt-8 text-center text-[14px] font-bold text-muted">
        Already have an account?{' '}
        <button onClick={onLogin} className="font-extrabold text-navy underline decoration-sun decoration-[3px] underline-offset-4">
          Log in
        </button>
      </p>
    </AuthShell>
  )
}
