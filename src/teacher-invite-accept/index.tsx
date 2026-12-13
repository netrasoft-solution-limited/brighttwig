import React from 'react'
import { Loader2 } from 'lucide-react'

import { AuthShell, Divider, Field } from '../shared/brighttwig/AuthShell'
import { ArrowChip, IMG } from '../shared/brighttwig/ui'

export type AcceptInviteValues = { name: string; password: string }

type Props = {
  busy?: boolean
  errorMessage?: string
  onSubmit?: (values: AcceptInviteValues) => void
  onHome?: () => void
}

export default function TeacherInviteAccept({ busy, errorMessage, onSubmit, onHome }: Props) {
  return (
    <AuthShell
      onHome={onHome}
      photo={IMG.mentor}
      accent="bg-leaf text-white"
      quote="Getting started took five minutes — the invite already had my classroom set up."
      author="A BrightTwig partner-school instructor"
    >
      <h1 className="font-display text-4xl font-bold tracking-tight">You're invited to teach</h1>
      <p className="mt-2 text-[15px] font-semibold text-muted">Set your name and a password to take over your classroom.</p>

      <Divider />

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          onSubmit?.({
            name: String(form.get('name') ?? ''),
            password: String(form.get('password') ?? ''),
          })
        }}
      >
        <Field name="name" label="Your name" placeholder="Ms. Adaeze" error={errorMessage} required />
        <Field name="password" label="Password" type="password" placeholder="At least 8 characters" hint="At least 8 characters." required />

        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-between rounded-full bg-leaf py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-80"
        >
          {busy ? 'Setting up…' : 'Accept invite'}
          {busy ? (
            <span className="grid size-7 place-items-center rounded-full bg-white text-leaf"><Loader2 className="size-3.5 animate-spin" /></span>
          ) : (
            <ArrowChip className="size-7 bg-white text-leaf" />
          )}
        </button>
      </form>
    </AuthShell>
  )
}
