import React, { useEffect, useState } from 'react'
import { listOpsSchools, updateOpsSchoolBilling, type BillingPatch, type OpsSchool } from '../lib/ops'
import { ApiError } from '../lib/api'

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
      </div>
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
    </div>
  )
}
