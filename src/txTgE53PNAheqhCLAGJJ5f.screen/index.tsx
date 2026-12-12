import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { AuthShell, Divider, Field, GoogleButton } from '../shared/brighttwig/AuthShell'
import { ArrowChip, IMG } from '../shared/brighttwig/ui'
import { forgotPassword, resetPassword } from '../lib/auth'
import { ApiError } from '../lib/api'

export type LogInValues = { email: string; password: string }

type Props = Partial<typeof args> & {
  onSubmit?: (values: LogInValues) => void
  onSignUp?: () => void
  onHome?: () => void
  errorMessage?: string
}

export default function LogIn(props: Props) {
  const { state, email, onSubmit, onSignUp, onHome, errorMessage } = { ...args, ...props }
  const loading = state === 'loading'
  const error = state === 'error'
  const [reset, setReset] = useState<'closed' | 'request' | 'code'>('closed')

  if (reset !== 'closed') {
    return (
      <ResetPassword
        step={reset}
        initialEmail={email}
        onCodeSent={() => setReset('code')}
        onDone={() => setReset('closed')}
        onHome={onHome}
      />
    )
  }

  return (
    <AuthShell
      onHome={onHome}
      photo={IMG.mentor}
      accent="bg-sky text-white"
      quote="The weekly report tells me exactly what she learned and what to practise."
      author="Grace L., mum of a Class 3 maker"
    >
      <h1 className="font-display text-4xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-[15px] font-semibold text-muted">See what your learner got up to this week.</p>

      <div className="mt-8">
        <GoogleButton label="Continue with Google" />
      </div>
      <Divider />

      {error && (
        <div role="alert" className="mb-4 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
          {errorMessage ?? 'That email and password don’t match. Try again, or reset your password.'}
        </div>
      )}

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          onSubmit?.({
            email: String(form.get('email') ?? ''),
            password: String(form.get('password') ?? ''),
          })
        }}
      >
        <Field name="email" label="Email" type="email" defaultValue={email} placeholder="you@family.com" required />
        <Field
          name="password"
          label="Password"
          type="password"
          placeholder="Your password"
          trailing={
            <button
              type="button"
              onClick={() => setReset('request')}
              className="text-[12px] font-extrabold text-sky"
            >
              Forgot password?
            </button>
          }
          required
        />
        <label className="flex items-center gap-2.5 text-[13px] font-bold">
          <input type="checkbox" defaultChecked className="size-4 accent-[#1b2a4a]" />
          Keep me logged in on this device
        </label>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-between rounded-full bg-navy py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
        >
          {loading ? 'Logging in…' : 'Log in'}
          {loading ? (
            <span className="grid size-7 place-items-center rounded-full bg-white text-navy"><Loader2 className="size-3.5 animate-spin" /></span>
          ) : (
            <ArrowChip className="size-7 bg-white text-navy" />
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-[14px] font-bold text-muted">
        New to BrightTwig?{' '}
        <button onClick={onSignUp} className="font-extrabold text-navy underline decoration-sun decoration-[3px] underline-offset-4">
          Start free trial
        </button>
      </p>
    </AuthShell>
  )
}

export const args = {
  state: 'default',
  email: 'grace@leefamily.com',
}

export const argTypes = {
  state: { control: 'select', options: ['default', 'error', 'loading'] },
  email: { control: 'text' },
}

/** The two-step "forgot password" flow, shown in place of the log-in form. */
function ResetPassword({
  step,
  initialEmail,
  onCodeSent,
  onDone,
  onHome,
}: {
  step: 'request' | 'code'
  initialEmail?: string
  onCodeSent: () => void
  onDone: () => void
  onHome?: () => void
}) {
  const [email, setEmail] = useState(initialEmail ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const requestCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const address = String(new FormData(e.currentTarget).get('email') ?? '')
    setEmail(address)
    setBusy(true)
    setError(null)
    try {
      await forgotPassword(address)
      onCodeSent()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const submitReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError(null)
    try {
      await resetPassword({
        email,
        code: String(form.get('code') ?? ''),
        password: String(form.get('password') ?? ''),
      })
      setDone(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <AuthShell onHome={onHome} photo={IMG.mentor} accent="bg-sky text-white" quote="All set." author="BrightTwig">
        <h1 className="font-display text-4xl font-bold tracking-tight">Password changed</h1>
        <p className="mt-2 text-[15px] font-semibold text-muted">You're signed out everywhere for safety. Log back in with your new password.</p>
        <button
          onClick={onDone}
          className="mt-8 flex w-full items-center justify-between rounded-full bg-navy py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]"
        >
          Back to log in
          <ArrowChip className="size-7 bg-white text-navy" />
        </button>
      </AuthShell>
    )
  }

  return (
    <AuthShell onHome={onHome} photo={IMG.mentor} accent="bg-sky text-white" quote="All set." author="BrightTwig">
      <h1 className="font-display text-4xl font-bold tracking-tight">Reset your password</h1>
      <p className="mt-2 text-[15px] font-semibold text-muted">
        {step === 'request'
          ? 'Enter your email and we’ll send you a code.'
          : `Enter the code we sent to ${email} and a new password.`}
      </p>

      {error && (
        <div role="alert" className="mt-4 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
          {error}
        </div>
      )}

      {step === 'request' ? (
        <form className="mt-6 space-y-4" onSubmit={requestCode}>
          <Field name="email" label="Email" type="email" defaultValue={email} placeholder="you@family.com" required />
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-between rounded-full bg-navy py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
          >
            {busy ? 'Sending…' : 'Send code'}
            {busy ? (
              <span className="grid size-7 place-items-center rounded-full bg-white text-navy"><Loader2 className="size-3.5 animate-spin" /></span>
            ) : (
              <ArrowChip className="size-7 bg-white text-navy" />
            )}
          </button>
        </form>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={submitReset}>
          <Field name="code" label="6-digit code" placeholder="123456" required />
          <Field name="password" label="New password" type="password" hint="At least 8 characters." required />
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-between rounded-full bg-navy py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
          >
            {busy ? 'Saving…' : 'Set new password'}
            {busy ? (
              <span className="grid size-7 place-items-center rounded-full bg-white text-navy"><Loader2 className="size-3.5 animate-spin" /></span>
            ) : (
              <ArrowChip className="size-7 bg-white text-navy" />
            )}
          </button>
        </form>
      )}

      <p className="mt-8 text-center text-[14px] font-bold text-muted">
        <button onClick={onDone} className="font-extrabold text-navy underline decoration-sun decoration-[3px] underline-offset-4">
          Back to log in
        </button>
      </p>
    </AuthShell>
  )
}
