import React, { useEffect, useState } from 'react'
import {
  createOpsInvoice,
  getOpsParentPlan,
  inviteOpsTutor,
  listOpsInvoices,
  listOpsPayments,
  listOpsSchools,
  listOpsTutors,
  refundOpsPayment,
  updateOpsParentPlan,
  updateOpsSchoolBilling,
  voidOpsInvoice,
  type BillingPatch,
  type OpsInvoice,
  type OpsParentPlan,
  type OpsPayment,
  type OpsSchool,
  type OpsTutor,
  type OpsTutorInvite,
  type ParentPlanPatch,
} from '../lib/ops'
import { ApiError } from '../lib/api'

const money = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`

const KEY_STORAGE = 'bt_ops_key'

export default function Ops() {
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY_STORAGE) ?? '')
  const [unlocked, setUnlocked] = useState(false)
  const [keyInput, setKeyInput] = useState('')
  const [schools, setSchools] = useState<OpsSchool[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = (k: string) => {
    setError(null)
    listOpsSchools(k)
      .then((s) => {
        setSchools(s)
        setUnlocked(true)
        sessionStorage.setItem(KEY_STORAGE, k)
      })
      .catch((err) => {
        setUnlocked(false)
        setError(err instanceof ApiError ? err.message : 'Couldn’t reach the server.')
      })
  }

  useEffect(() => {
    if (key) load(key)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!unlocked) {
    return (
      <div className="grid min-h-full place-items-center bg-slate-100 px-5 font-sans text-slate-900">
        <form
          className="w-full max-w-[360px] rounded-2xl bg-white p-6 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault()
            setKey(keyInput)
            load(keyInput)
          }}
        >
          <h1 className="text-lg font-bold">BrightTwig ops</h1>
          <p className="mt-1 text-sm text-slate-500">Internal only. Enter the ops key.</p>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Ops key"
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <button type="submit" className="mt-4 w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white">
            Unlock
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-slate-100 px-5 py-8 font-sans text-slate-900 sm:px-10">
      <div className="mx-auto max-w-[920px]">
        <h1 className="text-xl font-bold">Schools</h1>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        {!schools ? (
          <p className="mt-4 text-sm text-slate-500">Loading…</p>
        ) : schools.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No schools yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {schools.map((s) => (
              <SchoolRow key={s.id} school={s} opsKey={key} onSaved={(updated) => setSchools((all) => all!.map((x) => (x.id === updated.id ? updated : x)))} />
            ))}
          </div>
        )}

        <ParentPlanSection opsKey={key} />

        <TutorsSection opsKey={key} />
      </div>
    </div>
  )
}

function ParentPlanSection({ opsKey }: { opsKey: string }) {
  const [plan, setPlan] = useState<OpsParentPlan | null>(null)
  const [form, setForm] = useState<{ priceKobo: string; billingPeriod: OpsParentPlan['billingPeriod']; trialDays: string }>({
    priceKobo: '',
    billingPeriod: 'MONTHLY',
    trialDays: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getOpsParentPlan(opsKey)
      .then((p) => {
        setPlan(p)
        setForm({ priceKobo: String(p.priceKobo), billingPeriod: p.billingPeriod, trialDays: p.trialDays === null ? '' : String(p.trialDays) })
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load the parent plan.'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = async () => {
    setBusy(true)
    setError(null)
    setSaved(false)
    const patch: ParentPlanPatch = {
      priceKobo: Number(form.priceKobo) || 0,
      billingPeriod: form.billingPeriod,
      trialDays: form.trialDays === '' ? null : Number(form.trialDays),
    }
    try {
      const updated = await updateOpsParentPlan(opsKey, patch)
      setPlan(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-10">
      <h1 className="text-xl font-bold">Parent plan</h1>
      <p className="mt-1 text-sm text-slate-500">The one consumer subscription price, shown on every parent's Settings screen.</p>

      {!plan ? (
        <p className="mt-4 text-sm text-slate-500">Loading…</p>
      ) : (
        <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="block text-xs font-semibold text-slate-600">
              Price (kobo)
              <input
                type="number"
                value={form.priceKobo}
                onChange={(e) => setForm({ ...form, priceKobo: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Billing period
              <select
                value={form.billingPeriod}
                onChange={(e) => setForm({ ...form, billingPeriod: e.target.value as OpsParentPlan['billingPeriod'] })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              >
                <option value="MONTHLY">Monthly</option>
                <option value="TERMLY">Termly</option>
                <option value="ANNUAL">Annual</option>
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Trial days (blank = none)
              <input
                type="number"
                value={form.trialDays}
                onChange={(e) => setForm({ ...form, trialDays: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              />
            </label>
          </div>
          {form.priceKobo && (
            <p className="mt-3 text-xs text-slate-500">
              A parent would see: {money(Number(form.priceKobo) || 0)}/{{ MONTHLY: 'month', TERMLY: 'term', ANNUAL: 'year' }[form.billingPeriod]}
            </p>
          )}
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <button
            onClick={save}
            disabled={busy}
            className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Saving…' : saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>
      )}
    </div>
  )
}

function TutorsSection({ opsKey }: { opsKey: string }) {
  const [data, setData] = useState<{ tutors: OpsTutor[]; pendingInvites: OpsTutorInvite[] } | null>(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const load = () => listOpsTutors(opsKey).then(setData).catch(() => undefined)

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const invite = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSending(true)
    inviteOpsTutor(opsKey, email)
      .then(() => {
        setEmail('')
        load()
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t send that invite.'))
      .finally(() => setSending(false))
  }

  return (
    <div className="mt-10">
      <h1 className="text-xl font-bold">Tutors</h1>
      <form onSubmit={invite} className="mt-4 flex gap-2 rounded-xl bg-white p-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tutor@example.com"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
        />
        <button type="submit" disabled={sending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {sending ? 'Sending…' : 'Send invite'}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {!data ? (
        <p className="mt-4 text-sm text-slate-500">Loading…</p>
      ) : (
        <div className="mt-4 space-y-2">
          {data.tutors.map((t) => (
            <div key={t.id} className="rounded-xl bg-white p-4 text-sm">
              <p className="font-semibold">{t.name} <span className="font-normal text-slate-500">· {t.email}</span></p>
              {t.classroom ? (
                <p className="mt-1 text-slate-600">
                  {t.classroom.name} · Class {t.classroom.classLevel} · code <span className="font-mono">{t.classroom.code}</span> · {t.classroom.childCount} child{t.classroom.childCount === 1 ? '' : 'ren'}
                </p>
              ) : (
                <p className="mt-1 text-slate-500">No cohort set up yet.</p>
              )}
            </div>
          ))}
          {data.pendingInvites.map((i) => (
            <div key={i.id} className="rounded-xl bg-white p-4 text-sm text-slate-500">
              {i.email} · invite pending
            </div>
          ))}
          {data.tutors.length === 0 && data.pendingInvites.length === 0 && <p className="text-sm text-slate-500">No tutors yet.</p>}
        </div>
      )}
    </div>
  )
}

function SchoolRow({ school, opsKey, onSaved }: { school: OpsSchool; opsKey: string; onSaved: (s: OpsSchool) => void }) {
  const [form, setForm] = useState({
    status: school.status,
    pricingModel: school.pricingModel,
    seatLimit: school.seatLimit ?? '',
    flatPriceKobo: school.flatPriceKobo ?? '',
    pricePerChildKobo: school.pricePerChildKobo ?? '',
    billingPeriod: school.billingPeriod,
    manualOverride: school.manualOverride,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const save = async () => {
    setBusy(true)
    setError(null)
    setSaved(false)
    const patch: BillingPatch = {
      status: form.status,
      pricingModel: form.pricingModel,
      seatLimit: form.seatLimit === '' ? null : Number(form.seatLimit),
      flatPriceKobo: form.flatPriceKobo === '' ? null : Number(form.flatPriceKobo),
      pricePerChildKobo: form.pricePerChildKobo === '' ? null : Number(form.pricePerChildKobo),
      billingPeriod: form.billingPeriod,
      manualOverride: form.manualOverride,
    }
    try {
      const updated = await updateOpsSchoolBilling(opsKey, school.id, patch)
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
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-bold">{school.name}</p>
          <p className="text-xs text-slate-500">
            {school.contactEmail} · {school.classroomCount} classroom{school.classroomCount === 1 ? '' : 's'} · {school.childCount} student{school.childCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="block text-xs font-semibold text-slate-600">
          Status
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as OpsSchool['status'] })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="PENDING">Pending</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-600">
          Pricing model
          <select
            value={form.pricingModel}
            onChange={(e) => setForm({ ...form, pricingModel: e.target.value as OpsSchool['pricingModel'] })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="FLAT_SEAT_LIMIT">Flat + seat limit</option>
            <option value="PER_CHILD">Per child</option>
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-600">
          Billing period
          <select
            value={form.billingPeriod}
            onChange={(e) => setForm({ ...form, billingPeriod: e.target.value as OpsSchool['billingPeriod'] })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="MONTHLY">Monthly</option>
            <option value="TERMLY">Termly</option>
            <option value="ANNUAL">Annual</option>
          </select>
        </label>

        <label className="flex items-end gap-1.5 text-xs font-semibold text-slate-600">
          <input
            type="checkbox"
            checked={form.manualOverride}
            onChange={(e) => setForm({ ...form, manualOverride: e.target.checked })}
          />
          Manually activated
        </label>

        {form.pricingModel === 'FLAT_SEAT_LIMIT' ? (
          <>
            <label className="block text-xs font-semibold text-slate-600">
              Seat limit
              <input
                type="number"
                value={form.seatLimit}
                onChange={(e) => setForm({ ...form, seatLimit: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Flat price (kobo)
              <input
                type="number"
                value={form.flatPriceKobo}
                onChange={(e) => setForm({ ...form, flatPriceKobo: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              />
            </label>
          </>
        ) : (
          <label className="block text-xs font-semibold text-slate-600">
            Price per child (kobo)
            <input
              type="number"
              value={form.pricePerChildKobo}
              onChange={(e) => setForm({ ...form, pricePerChildKobo: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
            />
          </label>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      <button
        onClick={save}
        disabled={busy}
        className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
      >
        {busy ? 'Saving…' : saved ? 'Saved ✓' : 'Save'}
      </button>

      <FinanceSection schoolId={school.id} opsKey={opsKey} />
    </div>
  )
}

function FinanceSection({ schoolId, opsKey }: { schoolId: string; opsKey: string }) {
  const [open, setOpen] = useState(false)
  const [invoices, setInvoices] = useState<OpsInvoice[] | null>(null)
  const [payments, setPayments] = useState<OpsPayment[] | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    listOpsInvoices(opsKey, schoolId).then(setInvoices).catch(() => undefined)
    listOpsPayments(opsKey, schoolId).then(setPayments).catch(() => undefined)
  }

  const toggle = () => {
    setOpen((v) => !v)
    if (!invoices) load()
  }

  const voidIt = async (invoiceId: string) => {
    setError(null)
    try {
      await voidOpsInvoice(opsKey, schoolId, invoiceId)
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t void that invoice.')
    }
  }

  const refund = async (payment: OpsPayment) => {
    const input = window.prompt(`Refund how much, in kobo? (max ${payment.amountKobo})`, String(payment.amountKobo))
    if (input === null) return
    const amountKobo = Number(input)
    if (!Number.isFinite(amountKobo) || amountKobo <= 0) return
    setError(null)
    try {
      await refundOpsPayment(opsKey, payment.id, amountKobo)
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t process that refund.')
    }
  }

  return (
    <div className="mt-4 border-t border-slate-200 pt-3">
      <button onClick={toggle} className="text-xs font-bold text-slate-700 underline">
        {open ? 'Hide' : 'Show'} invoices & payments
      </button>

      {open && (
        <div className="mt-3 space-y-4">
          {error && <p className="text-xs text-red-600">{error}</p>}

          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-700">Invoices</p>
              <button onClick={() => setNewOpen((v) => !v)} className="text-xs font-bold text-slate-900 underline">
                + New invoice
              </button>
            </div>

            {newOpen && (
              <NewInvoiceForm
                schoolId={schoolId}
                opsKey={opsKey}
                onCreated={() => {
                  setNewOpen(false)
                  load()
                }}
              />
            )}

            {!invoices ? (
              <p className="mt-2 text-xs text-slate-500">Loading…</p>
            ) : invoices.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No invoices yet.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {invoices.map((inv) => (
                  <li key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span>
                      {inv.title} — {money(inv.totalKobo)} · <span className="font-bold">{inv.status}</span>
                    </span>
                    {inv.status === 'UNPAID' && (
                      <button onClick={() => voidIt(inv.id)} className="font-bold text-red-600 underline">
                        Void
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-slate-700">Payments</p>
            {!payments ? (
              <p className="mt-2 text-xs text-slate-500">Loading…</p>
            ) : payments.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No payments yet.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {payments.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span>
                      {money(p.amountKobo)} · {p.invoiceId ? 'invoice' : 'subscription'} · <span className="font-bold">{p.status}</span>
                      {p.status === 'REFUNDED' && ` (${money(p.refundedAmountKobo ?? 0)})`}
                    </span>
                    {p.status === 'SUCCESS' && (
                      <button onClick={() => refund(p)} className="font-bold text-red-600 underline">
                        Refund
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function NewInvoiceForm({ schoolId, opsKey, onCreated }: { schoolId: string; opsKey: string; onCreated: () => void }) {
  const [title, setTitle] = useState('')
  const [items, setItems] = useState([{ description: '', quantity: 1, unitAmountKobo: 0 }])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateItem = (i: number, patch: Partial<(typeof items)[0]>) => {
    setItems((all) => all.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const cleaned = items.filter((it) => it.description.trim() && it.unitAmountKobo > 0)
    if (!title.trim() || cleaned.length === 0) return
    setBusy(true)
    setError(null)
    try {
      await createOpsInvoice(opsKey, schoolId, title.trim(), cleaned)
      onCreated()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t create that invoice.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-2 rounded-lg bg-slate-50 p-3">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Invoice title, e.g. Term 1 materials fee"
        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
      />
      <div className="mt-2 space-y-1.5">
        {items.map((it, i) => (
          <div key={i} className="flex gap-1.5">
            <input
              value={it.description}
              onChange={(e) => updateItem(i, { description: e.target.value })}
              placeholder="Description"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
            />
            <input
              type="number"
              min={1}
              value={it.quantity}
              onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })}
              className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
            />
            <input
              type="number"
              min={0}
              value={it.unitAmountKobo}
              onChange={(e) => updateItem(i, { unitAmountKobo: Number(e.target.value) })}
              placeholder="kobo"
              className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setItems((all) => [...all, { description: '', quantity: 1, unitAmountKobo: 0 }])}
        className="mt-1.5 text-xs font-bold text-slate-700 underline"
      >
        + line item
      </button>
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      <button type="submit" disabled={busy} className="mt-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60">
        {busy ? 'Creating…' : 'Create invoice'}
      </button>
    </form>
  )
}
