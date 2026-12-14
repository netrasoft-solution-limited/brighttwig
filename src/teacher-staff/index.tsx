import React, { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'

import { getMyLeave, getMyProfile, requestLeave, updateMyProfile, type LeaveRequest, type TeacherProfile } from '../lib/staff'
import { getMyPayslips, type Payslip } from '../lib/payroll'
import { ApiError } from '../lib/api'

const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`

type Props = {
  onBack?: () => void
}

const LEAVE_STATUS_COLOR: Record<string, string> = {
  PENDING: 'bg-sun/20 text-[#92650a]',
  APPROVED: 'bg-leaf/10 text-leaf',
  DECLINED: 'bg-tomato/10 text-tomato',
}

export default function TeacherStaff({ onBack }: Props) {
  const [profile, setProfile] = useState<TeacherProfile | null>(null)
  const [leave, setLeave] = useState<LeaveRequest[] | null>(null)
  const [payslips, setPayslips] = useState<Payslip[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    getMyProfile().then(setProfile).catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load your profile.'))
    getMyLeave().then(setLeave).catch(() => undefined)
    getMyPayslips().then(setPayslips).catch(() => undefined)
  }

  useEffect(load, [])

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <main className="mx-auto max-w-[640px] px-5 py-10 sm:px-10">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back to classroom
        </button>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">My profile</h1>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {!profile ? (
          <p className="mt-6 text-[14px] font-semibold text-muted">Loading…</p>
        ) : (
          <>
            <section className="mt-5 rounded-[26px] bg-white p-6">
              <p className="text-[13px] font-bold text-muted">{profile.title ?? 'No title set yet'}</p>
              <h2 className="mt-1 font-display text-xl font-bold">{profile.name}</h2>
              <p className="text-[13px] font-semibold text-muted">{profile.email}</p>
              <ProfileForm profile={profile} onSaved={setProfile} />
            </section>

            <section className="mt-5 rounded-[26px] bg-white p-6">
              <h2 className="font-display text-xl font-bold">Leave</h2>
              <LeaveForm onRequested={load} />
              {!leave ? (
                <p className="mt-4 text-[14px] font-semibold text-muted">Loading…</p>
              ) : leave.length === 0 ? (
                <p className="mt-4 text-[14px] font-semibold text-muted">No leave requests yet.</p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {leave.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3.5">
                      <div>
                        <p className="text-[13px] font-extrabold">
                          {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
                        </p>
                        {l.reason && <p className="text-[12px] font-semibold text-muted">{l.reason}</p>}
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${LEAVE_STATUS_COLOR[l.status]}`}>{l.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {payslips && payslips.length > 0 && (
              <section className="mt-5 rounded-[26px] bg-white p-6">
                <h2 className="font-display text-xl font-bold">Payslips</h2>
                <ul className="mt-4 space-y-2.5">
                  {payslips.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3.5">
                      <div>
                        <p className="text-[13px] font-extrabold">
                          {new Date(p.periodStart).toLocaleDateString()} – {new Date(p.periodEnd).toLocaleDateString()}
                        </p>
                        <p className="text-[12px] font-semibold text-muted">
                          Paid {new Date(p.paidAt).toLocaleDateString()}
                          {p.note ? ` · ${p.note}` : ''}
                        </p>
                      </div>
                      <p className="text-[13px] font-extrabold">{naira(p.netKobo)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function ProfileForm({ profile, onSaved }: { profile: TeacherProfile; onSaved: (p: TeacherProfile) => void }) {
  const [phone, setPhone] = useState(profile.phone ?? '')
  const [bio, setBio] = useState(profile.bio ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const updated = await updateMyProfile({ phone: phone.trim(), bio: bio.trim() })
      onSaved(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <label className="block">
        <span className="text-[13px] font-extrabold">Phone</span>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+234…"
          className="mt-1.5 w-full rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
        />
      </label>
      <label className="block">
        <span className="text-[13px] font-extrabold">About you</span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          placeholder="A short bio parents and your school can see."
          className="mt-1.5 w-full rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
        />
      </label>
      {error && <p className="text-[12px] font-bold text-tomato">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
      >
        {busy && <Loader2 className="size-3.5 animate-spin" />} {saved ? 'Saved ✓' : 'Save'}
      </button>
    </form>
  )
}

function LeaveForm({ onRequested }: { onRequested: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Captured now, not read via e.currentTarget after the await — the DOM only guarantees
    // that reference while the event is still synchronously dispatching.
    const form = e.currentTarget
    const data = new FormData(form)
    const startDate = String(data.get('startDate') ?? '')
    const endDate = String(data.get('endDate') ?? '')
    const reason = String(data.get('reason') ?? '').trim()
    if (!startDate || !endDate) return
    setBusy(true)
    setError(null)
    try {
      await requestLeave({ startDate, endDate, reason: reason || undefined })
      form.reset()
      onRequested()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t submit that request.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 rounded-2xl bg-cream p-4">
      <div className="grid gap-2.5 sm:grid-cols-2">
        <input name="startDate" type="date" required className="rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy" />
        <input name="endDate" type="date" required className="rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy" />
        <input
          name="reason"
          placeholder="Reason (optional)"
          className="rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy sm:col-span-2"
        />
      </div>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="mt-2.5 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
      >
        {busy && <Loader2 className="size-3.5 animate-spin" />} Request leave
      </button>
    </form>
  )
}
