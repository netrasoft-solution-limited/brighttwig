import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { IMG, Logo } from './ui'

/** Split layout for sign up and log in: the form on cream, a classroom photo with a quote beside it. */
export function AuthShell({
  children,
  photo = IMG.blocks,
  quote,
  author,
  accent = 'bg-sun text-navy',
  onHome,
}: {
  children: React.ReactNode
  photo?: string
  quote: string
  author: string
  accent?: string
  onHome?: () => void
}) {
  return (
    <div className="grid min-h-full bg-cream font-sans text-navy antialiased lg:h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex min-h-full flex-col px-5 py-6 sm:px-10 lg:overflow-y-auto lg:px-16">
        <div className="flex items-center justify-between">
          <div onClick={onHome} className="cursor-pointer">
            <Logo />
          </div>
          <button
            onClick={onHome}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
          >
            <ArrowLeft className="size-3.5" strokeWidth={3} /> Back to home
          </button>
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">{children}</div>
        <p className="text-center text-[12px] font-bold text-muted">
          No ads, no strangers, ever. · © BrightTwig ·{' '}
          <a href="/pages/privacy/" className="underline">Privacy</a>
        </p>
      </div>

      <div className="relative hidden p-4 lg:block">
        <div className="relative h-full overflow-hidden rounded-[32px]">
          <img src={photo} alt="Children learning together in a BrightTwig classroom" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,rgba(20,24,40,0.7),transparent)]" />
          <figure className={`absolute bottom-8 left-8 right-8 max-w-[440px] rounded-[24px] p-6 ${accent}`}>
            <blockquote className="font-display text-2xl font-semibold leading-snug">“{quote}”</blockquote>
            <figcaption className="mt-4 text-[13px] font-bold opacity-75">— {author}</figcaption>
          </figure>
        </div>
      </div>
    </div>
  )
}

export function Field({
  label,
  name,
  type = 'text',
  defaultValue,
  placeholder,
  error,
  hint,
  trailing,
  required,
}: {
  label: string
  name?: string
  type?: string
  defaultValue?: string
  placeholder?: string
  error?: string
  hint?: React.ReactNode
  trailing?: React.ReactNode
  required?: boolean
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-[13px] font-extrabold">
        {label}
        {trailing}
      </span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        aria-invalid={!!error}
        className={`mt-1.5 w-full rounded-2xl border-2 bg-white px-4 py-3 text-[15px] font-semibold text-navy outline-none transition-colors duration-150 placeholder:text-faded focus:border-navy ${error ? 'border-tomato' : 'border-transparent'}`}
      />
      {error ? (
        <span role="alert" className="mt-1.5 block text-[12px] font-bold text-tomato">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-[12px] font-bold text-muted">{hint}</span>
      ) : null}
    </label>
  )
}

export function GoogleButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-center gap-2.5 rounded-full bg-white py-3 text-[14px] font-extrabold transition-colors duration-150 hover:bg-peach"
    >
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
        <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
        <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8z" />
        <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
      </svg>
      {label}
    </button>
  )
}

export function Divider() {
  return (
    <div className="my-6 flex items-center gap-3 text-[12px] font-extrabold text-muted">
      <span className="h-px flex-1 bg-navy/10" /> or <span className="h-px flex-1 bg-navy/10" />
    </div>
  )
}
