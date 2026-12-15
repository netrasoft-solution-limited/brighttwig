import React, { useEffect, useState } from 'react'
import { Check, Download, KeyRound, Loader2, Sparkles } from 'lucide-react'

import { Sidebar } from '../gbvo3Zdnjw8ooqcraDBbhb.screen/components/Sidebar'
import { setChildPin } from '../lib/children'
import {
  getParentBillingStatus,
  parentReceiptUrl,
  startParentCheckout,
  verifyParentPayment,
  type ParentBillingStatus,
} from '../lib/parent-billing'
import { ApiError } from '../lib/api'
import type { ChildSummary } from '../lib/auth'

type Tab = 'home' | 'classes' | 'reports' | 'messages' | 'settings'

type Props = {
  childId: string
  kids: ChildSummary[]
  onNavigate?: (tab: Tab) => void
  onSelectChild?: (id: string) => void
  onAddChild?: () => void
  onAvatarUploaded?: (childId: string, url: string) => void
  onPinSet?: (childId: string) => void
  onLogout?: () => void
}

const money = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`
const PERIOD_LABEL: Record<string, string> = { MONTHLY: 'month', TERMLY: 'term', ANNUAL: 'year' }

export default function ParentSettings({ childId, kids, onNavigate, onSelectChild, onAddChild, onAvatarUploaded, onPinSet, onLogout }: Props) {
  const [billing, setBilling] = useState<ParentBillingStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [checkoutBusy, setCheckoutBusy] = useState(false)

  const load = () => {
    getParentBillingStatus()
      .then(setBilling)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load your plan.'))
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const reference = params.get('billingReturn')
    if (reference) {
      verifyParentPayment(reference)
        .catch(() => undefined)
        .finally(() => {
          window.history.replaceState(null, '', window.location.pathname + window.location.hash)
          load()
        })
    } else {
      load()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const subscribe = async () => {
    setCheckoutBusy(true)
    setError(null)
    try {
      const { authorizationUrl, reference } = await startParentCheckout()
      if (authorizationUrl.startsWith('simulated://')) {
        await verifyParentPayment(reference)
        load()
      } else {
        window.location.href = authorizationUrl
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t start checkout. Try again.')
    } finally {
      setCheckoutBusy(false)
    }
  }

  return (
    <div className="flex min-h-full bg-cream font-sans text-navy antialiased lg:h-screen">
      <Sidebar
        kids={kids}
        selectedChildId={childId}
        onSelectChild={onSelectChild}
        onAddChild={onAddChild}
        onAvatarUploaded={onAvatarUploaded}
        active="settings"
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="min-w-0 flex-1 px-5 pb-28 pt-6 sm:px-8 lg:overflow-y-auto lg:px-10 lg:pb-12 lg:pt-8">
        <header>
          <button onClick={() => onNavigate?.('home')} className="text-[13px] font-bold text-muted hover:text-navy">
            ← Back to dashboard
          </button>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Settings</h1>
        </header>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {!billing && !error ? (
          <p className="mt-6 text-[14px] font-semibold text-muted">Loading…</p>
        ) : billing ? (
          <section className="mt-6 max-w-[560px] rounded-[26px] bg-navy p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className={`inline-block rounded-full px-3 py-1 text-[12px] font-extrabold ${billing.subscriptionActive ? 'bg-leaf/20 text-leaf' : 'bg-white/15 text-white'}`}>
                  {billing.subscriptionActive ? 'Subscribed' : 'Free'}
                </span>
                {billing.subscriptionActive && billing.subscriptionPeriodEnd && (
                  <p className="mt-2 text-[13px] font-semibold text-white/80">
                    Renews {new Date(billing.subscriptionPeriodEnd).toLocaleDateString()}
                  </p>
                )}
                {!billing.subscriptionActive && billing.trialEndsAt && (
                  <p className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-white/80">
                    <Sparkles className="size-3.5" /> Trial until {new Date(billing.trialEndsAt).toLocaleDateString()}
                  </p>
                )}
              </div>

              {!billing.subscriptionActive &&
                (billing.plan.priceKobo > 0 ? (
                  <button
                    onClick={subscribe}
                    disabled={checkoutBusy}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-sun px-4 py-2.5 text-[13px] font-extrabold text-navy transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                  >
                    {checkoutBusy && <Loader2 className="size-3.5 animate-spin" />}
                    Subscribe · {money(billing.plan.priceKobo)}/{PERIOD_LABEL[billing.plan.billingPeriod]}
                  </button>
                ) : (
                  <p className="max-w-[220px] text-right text-[13px] font-semibold text-white/80">
                    Plans aren’t available yet — stay tuned.
                  </p>
                ))}
            </div>

            {billing.payments.filter((p) => p.status === 'SUCCESS' || p.status === 'REFUNDED').length > 0 && (
              <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
                {billing.payments
                  .filter((p) => p.status === 'SUCCESS' || p.status === 'REFUNDED')
                  .map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold text-white/80">
                      <span>
                        {p.paidAt && new Date(p.paidAt).toLocaleDateString()} · {money(p.amountKobo)}
                        {p.status === 'REFUNDED' && ` · refunded ${money(p.refundedAmountKobo ?? 0)}`}
                      </span>
                      <a
                        href={parentReceiptUrl(p.reference)}
                        className="flex items-center gap-1 whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-extrabold text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/25"
                      >
                        <Download className="size-3" /> Receipt
                      </a>
                    </li>
                  ))}
              </ul>
            )}
          </section>
        ) : null}

        <section className="mt-5 max-w-[560px] rounded-[26px] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream"><KeyRound className="size-5" strokeWidth={2.5} /></span>
            <div>
              <h2 className="font-display text-lg font-bold">Kid mode PINs</h2>
              <p className="text-[13px] font-bold text-muted">Let each child open their own classes with a 4-digit PIN, no password needed.</p>
            </div>
          </div>
          <ul className="mt-5 space-y-3">
            {kids.map((k) => (
              <ChildPinRow key={k.id} child={k} onSaved={() => onPinSet?.(k.id)} />
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}

function ChildPinRow({ child, onSaved }: { child: ChildSummary; onSaved: () => void }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    if (!/^\d{4}$/.test(pin)) {
      setError('Use exactly 4 digits.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await setChildPin(child.id, pin)
      setSaved(true)
      setPin('')
      onSaved()
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that PIN.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4">
      <div>
        <p className="text-[14px] font-extrabold">{child.name}</p>
        <p className="text-[12px] font-bold text-muted">{child.hasPin ? 'Has a PIN set' : 'No PIN yet'}</p>
      </div>
      <div className="flex items-center gap-2">
        <input
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          placeholder="1234"
          inputMode="numeric"
          maxLength={4}
          className="w-20 rounded-xl border-2 border-transparent bg-white px-3 py-2 text-center text-[14px] font-bold tracking-[0.2em] text-navy outline-none focus:border-navy"
        />
        <button
          onClick={save}
          disabled={busy}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : saved ? <Check className="size-3.5" /> : null}
          {saved ? 'Saved' : child.hasPin ? 'Change' : 'Set PIN'}
        </button>
      </div>
      {error && <p role="alert" className="w-full text-[12px] font-bold text-tomato">{error}</p>}
    </li>
  )
}
