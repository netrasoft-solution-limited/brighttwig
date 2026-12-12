import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { AuthShell, Divider, Field, GoogleButton } from '../shared/brighttwig/AuthShell'
import { ArrowChip } from '../shared/brighttwig/ui'

export type SignUpValues = { parentName: string; email: string; password: string; childName: string; childClass: number }

type Props = Partial<typeof args> & {
  onSubmit?: (values: SignUpValues) => void
  onLogin?: () => void
  onHome?: () => void
  onTeacher?: () => void
  errorMessage?: string
}

export default function SignUp(props: Props) {
  const { state, parentName, email, childName, childClass, onSubmit, onLogin, onHome, onTeacher, errorMessage } = { ...args, ...props }
  const [picked, setPicked] = useState(childClass)
  const submitting = state === 'submitting'
  const error = state === 'error'

  return (
    <AuthShell
      onHome={onHome}
      quote="I built a bridge and it didn’t fall down!"
      author="Leo, 6, Class 1"
    >
      <h1 className="font-display text-4xl font-bold tracking-tight">Start your free 14 days</h1>
      <p className="mt-2 text-[15px] font-semibold text-muted">Set up a grown-up account, then tell us about your little learner.</p>

      <div className="mt-8">
        <GoogleButton label="Sign up with Google" />
      </div>
      <Divider />

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          onSubmit?.({
            parentName: String(form.get('parentName') ?? ''),
            email: String(form.get('email') ?? ''),
            password: String(form.get('password') ?? ''),
            childName: String(form.get('childName') ?? ''),
            childClass: picked ?? 1,
          })
        }}
      >
        <Field name="parentName" label="Your name" defaultValue={parentName} placeholder="Grace Lee" required />
        <Field
          name="email"
          label="Email"
          type="email"
          defaultValue={email}
          placeholder="you@family.com"
          error={error ? errorMessage ?? 'That email already has a BrightTwig account. Log in instead?' : undefined}
          required
        />
        <Field name="password" label="Password" type="password" placeholder="At least 8 characters" hint="At least 8 characters." required />

        <div className="rounded-[22px] bg-white p-4">
          <Field name="childName" label="Child’s first name" defaultValue={childName} placeholder="Aarav" required />
          <p className="mt-4 text-[13px] font-extrabold">Which class are they in?</p>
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
          <p className="mt-2 text-[12px] font-bold text-muted">{CLASSES[picked - 1]?.label} · you can add up to 3 children later.</p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-between rounded-full bg-sun py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
        >
          {submitting ? 'Creating your account…' : 'Create account'}
          {submitting ? (
            <span className="grid size-7 place-items-center rounded-full bg-navy text-white"><Loader2 className="size-3.5 animate-spin" /></span>
          ) : (
            <ArrowChip className="size-7 bg-navy text-white" />
          )}
        </button>
        <p className="text-center text-[12px] font-bold text-muted">No card needed. Cancel any time.</p>
      </form>

      <p className="mt-8 text-center text-[14px] font-bold text-muted">
        Already have an account?{' '}
        <button onClick={onLogin} className="font-extrabold text-navy underline decoration-sun decoration-[3px] underline-offset-4">
          Log in
        </button>
      </p>
      <p className="mt-2 text-center text-[13px] font-bold text-muted">
        Teaching a class?{' '}
        <button onClick={onTeacher} className="font-extrabold text-navy underline decoration-leaf decoration-[3px] underline-offset-4">
          Set up your classroom
        </button>
      </p>
    </AuthShell>
  )
}

export const args = {
  state: 'default',
  parentName: 'Grace Lee',
  email: 'grace@leefamily.com',
  childName: 'Aarav',
  childClass: 3,
}

export const argTypes = {
  state: { control: 'select', options: ['default', 'error', 'submitting'] },
  parentName: { control: 'text' },
  email: { control: 'text' },
  childName: { control: 'text' },
  childClass: { control: 'range', min: 1, max: 5, step: 1 },
}

const CLASSES = [
  { label: 'Tiny Explorers', age: '5–6', bg: 'bg-tomato', text: 'text-white' },
  { label: 'Star Seekers', age: '6–7', bg: 'bg-sun', text: 'text-navy' },
  { label: 'Curious Inventors', age: '7–8', bg: 'bg-leaf', text: 'text-white' },
  { label: 'Bold Adventurers', age: '8–9', bg: 'bg-sky', text: 'text-white' },
  { label: 'Future Makers', age: '9–10', bg: 'bg-navy', text: 'text-white' },
]
