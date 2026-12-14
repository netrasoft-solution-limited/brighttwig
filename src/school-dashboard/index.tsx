import React, { useEffect, useState } from 'react'
import {
  Award,
  Banknote,
  BookOpen,
  Calendar,
  CalendarCheck,
  Check,
  Copy,
  Download,
  FileText,
  LogOut,
  Loader2,
  Plus,
  School as SchoolIcon,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'

import { Logo } from '../shared/brighttwig/ui'
import {
  createClassroom,
  enrollChildren,
  getBillingStatus,
  getClassroomRoster,
  getClassroomTimetable,
  getSchoolOverview,
  inviteTeacher,
  startCheckout,
  verifyPayment,
  type BillingStatus,
  type EnrolledChild,
  type SchoolClassroom,
  type SchoolOverview,
} from '../lib/schools'
import { minutesToClock, DAY_NAMES, type TimetableSlot } from '../lib/timetable'
import { checkoutInvoice, getInvoices, invoiceReceiptUrl, subscriptionReceiptUrl, type Invoice } from '../lib/finance'
import {
  approveLeave,
  declineLeave,
  getSchoolLeave,
  getSchoolStaff,
  setStaffTitle,
  type SchoolLeaveRequest,
  type StaffMember,
} from '../lib/staff'
import { censusReportUrl, getSchoolPayroll, recordPayslip, type SchoolPayslip } from '../lib/payroll'
import { getSchoolInsights, type SchoolInsights } from '../lib/insights'
import { ApiError } from '../lib/api'

type Props = {
  schoolName: string
  onLogout?: () => void
}

const STATUS_LABEL: Record<string, string> = { PENDING: 'Awaiting payment', ACTIVE: 'Active', SUSPENDED: 'Suspended' }
const STATUS_COLOR: Record<string, string> = {
  PENDING: 'bg-sun/20 text-[#92650a]',
  ACTIVE: 'bg-leaf/10 text-leaf',
  SUSPENDED: 'bg-tomato/10 text-tomato',
}

const money = (kobo: number) => `₦${(kobo / 100).toLocaleString()}`

export default function SchoolDashboard({ schoolName, onLogout }: Props) {
  const [overview, setOverview] = useState<SchoolOverview | null>(null)
  const [billing, setBilling] = useState<BillingStatus | null>(null)
  const [invoices, setInvoices] = useState<Invoice[] | null>(null)
  const [staff, setStaff] = useState<StaffMember[] | null>(null)
  const [leave, setLeave] = useState<SchoolLeaveRequest[] | null>(null)
  const [payroll, setPayroll] = useState<SchoolPayslip[] | null>(null)
  const [insights, setInsights] = useState<SchoolInsights | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [newClassroomOpen, setNewClassroomOpen] = useState(false)

  const load = () => {
    Promise.all([getSchoolOverview(), getBillingStatus(), getInvoices(), getSchoolStaff(), getSchoolLeave(), getSchoolPayroll(), getSchoolInsights()])
      .then(([o, b, i, s, l, p, ins]) => {
        setOverview(o)
        setBilling(b)
        setInvoices(i)
        setStaff(s)
        setLeave(l)
        setPayroll(p)
        setInsights(ins)
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load your school.'))
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const reference = params.get('billingReturn')
    if (reference) {
      verifyPayment(reference)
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

  const payNow = async () => {
    setCheckoutBusy(true)
    try {
      const { authorizationUrl, reference } = await startCheckout()
      if (authorizationUrl.startsWith('simulated://')) {
        await verifyPayment(reference)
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

  const planConfigured = overview && (overview.pricingModel === 'FLAT_SEAT_LIMIT' ? overview.flatPriceKobo : overview.pricePerChildKobo)

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <header className="flex items-center justify-between px-5 py-6 sm:px-10">
        <Logo />
        <div className="flex items-center gap-2">
          <a
            href={censusReportUrl()}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
          >
            <Download className="size-3.5" strokeWidth={3} /> Census report
          </a>
          <button onClick={onLogout} className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft">
            <LogOut className="size-3.5" strokeWidth={3} /> Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[960px] px-5 pb-16 sm:px-10">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{schoolName}</h1>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {!overview && !error && <p className="mt-6 text-[14px] font-semibold text-muted">Loading…</p>}

        {overview && billing && (
          <>
            <section className="mt-6 rounded-[26px] bg-navy p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className={`inline-block rounded-full px-3 py-1 text-[12px] font-extrabold ${STATUS_COLOR[overview.status]}`}>
                    {STATUS_LABEL[overview.status]}
                  </span>
                  {overview.currentPeriodEnd && (
                    <p className="mt-2 text-[13px] font-semibold text-white/80">
                      Covered through {new Date(overview.currentPeriodEnd).toLocaleDateString()}
                    </p>
                  )}
                  {billing.manualOverride && <p className="mt-1 text-[12px] font-bold text-white/60">Activated by BrightTwig.</p>}
                </div>

                {overview.status !== 'ACTIVE' && (
                  planConfigured ? (
                    <button
                      onClick={payNow}
                      disabled={checkoutBusy}
                      className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-sun px-4 py-2.5 text-[13px] font-extrabold text-navy transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                    >
                      {checkoutBusy && <Loader2 className="size-3.5 animate-spin" />}
                      Pay{' '}
                      {overview.pricingModel === 'FLAT_SEAT_LIMIT'
                        ? money(overview.flatPriceKobo!)
                        : `${money(overview.pricePerChildKobo!)}/child`}
                    </button>
                  ) : (
                    <p className="max-w-[260px] text-right text-[13px] font-semibold text-white/80">
                      Your plan is being set up — we'll be in touch to confirm pricing.
                    </p>
                  )
                )}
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
                        <a href={subscriptionReceiptUrl(p.reference)} className="flex items-center gap-1 whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-extrabold text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/25">
                          <Download className="size-3" /> Receipt
                        </a>
                      </li>
                    ))}
                </ul>
              )}
            </section>

            {insights && <InsightsSection insights={insights} />}

            {invoices && invoices.length > 0 && <InvoicesSection invoices={invoices} />}

            {staff && staff.length > 0 && <StaffSection staff={staff} onChanged={load} />}

            {staff && staff.length > 0 && <PayrollSection staff={staff} payroll={payroll ?? []} onChanged={load} />}

            {leave && leave.length > 0 && <LeaveSection requests={leave} onChanged={load} />}

            <section className="mt-5 rounded-[26px] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">Classrooms</h2>
                <button
                  onClick={() => setNewClassroomOpen((v) => !v)}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cream px-3.5 py-2 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
                >
                  <Plus className="size-3.5" strokeWidth={3} /> New classroom
                </button>
              </div>

              {newClassroomOpen && (
                <NewClassroomForm
                  onCreated={() => {
                    setNewClassroomOpen(false)
                    load()
                  }}
                />
              )}

              {overview.classrooms.length === 0 ? (
                <p className="mt-4 text-[14px] font-semibold text-muted">No classrooms yet. Create one to start inviting instructors and enrolling students.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {overview.classrooms.map((c) => (
                    <ClassroomCard key={c.id} classroom={c} onChanged={load} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

const CLASS_LEVELS = [
  { level: 1, label: 'Tiny Explorers (5–6)' },
  { level: 2, label: 'Star Seekers (6–7)' },
  { level: 3, label: 'Curious Inventors (7–8)' },
  { level: 4, label: 'Bold Adventurers (8–9)' },
  { level: 5, label: 'Future Makers (9–10)' },
]

function NewClassroomForm({ onCreated }: { onCreated: () => void }) {
  const [classLevel, setClassLevel] = useState(3)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const name = String(new FormData(e.currentTarget).get('name') ?? '').trim()
    if (!name) return
    setBusy(true)
    setError(null)
    try {
      await createClassroom({ name, classLevel })
      onCreated()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t create that classroom.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl bg-cream p-4">
      <div className="flex flex-wrap gap-3">
        <input
          name="name"
          placeholder="Robotics Term 1"
          required
          className="min-w-0 flex-1 rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
        />
        <select
          value={classLevel}
          onChange={(e) => setClassLevel(Number(e.target.value))}
          className="rounded-2xl border-2 border-transparent bg-white px-3 py-2.5 text-[13px] font-bold text-navy outline-none focus:border-navy"
        >
          {CLASS_LEVELS.map((c) => (
            <option key={c.level} value={c.level}>
              Class {c.level} · {c.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={busy}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
        >
          {busy && <Loader2 className="size-3.5 animate-spin" />} Create
        </button>
      </div>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
    </form>
  )
}

function InsightsSection({ insights }: { insights: SchoolInsights }) {
  const tiles = [
    { icon: Users, label: 'Enrolled', value: `${insights.enrolledChildren}`, sub: `${insights.classroomCount} classroom${insights.classroomCount === 1 ? '' : 's'}` },
    { icon: CalendarCheck, label: 'Attendance', value: insights.attendanceRate === null ? '—' : `${insights.attendanceRate}%`, sub: insights.attendanceRate === null ? 'No records yet' : 'present rate' },
    { icon: Award, label: 'Average grade', value: insights.averageGrade === null ? '—' : `${insights.averageGrade}%`, sub: insights.averageGrade === null ? 'No grades yet' : 'across assessments' },
    { icon: BookOpen, label: 'Overdue loans', value: `${insights.overdueLoans}`, sub: 'library books' },
    { icon: Wallet, label: 'Revenue', value: money(insights.totalRevenueKobo), sub: 'received to date' },
    { icon: Banknote, label: 'Payroll', value: money(insights.totalPayrollKobo), sub: 'paid to date' },
  ]

  return (
    <section className="mt-6 rounded-[26px] bg-white p-6">
      <h2 className="font-display text-xl font-bold">Insights</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl bg-cream p-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white"><t.icon className="size-4" /></span>
            <p className="mt-2.5 font-display text-2xl font-bold">{t.value}</p>
            <p className="text-[12px] font-extrabold text-muted">{t.label} · {t.sub}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

const INVOICE_STATUS_COLOR: Record<string, string> = {
  UNPAID: 'bg-sun/20 text-[#92650a]',
  PAID: 'bg-leaf/10 text-leaf',
  VOID: 'bg-cream text-muted',
}

function InvoicesSection({ invoices }: { invoices: Invoice[] }) {
  const [payingId, setPayingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const pay = async (invoiceId: string) => {
    setPayingId(invoiceId)
    setError(null)
    try {
      const { authorizationUrl, reference } = await checkoutInvoice(invoiceId)
      if (authorizationUrl.startsWith('simulated://')) {
        await verifyPayment(reference)
        window.location.reload()
      } else {
        window.location.href = authorizationUrl
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t start checkout. Try again.')
      setPayingId(null)
    }
  }

  return (
    <section className="mt-5 rounded-[26px] bg-white p-6">
      <h2 className="font-display text-xl font-bold">Invoices</h2>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
      <ul className="mt-4 space-y-3">
        {invoices.map((inv) => (
          <li key={inv.id} className="rounded-2xl bg-cream p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white"><FileText className="size-4" /></span>
                <div>
                  <p className="text-[14px] font-extrabold">{inv.title}</p>
                  <p className="text-[12px] font-bold text-muted">{new Date(inv.createdAt).toLocaleDateString()} · {money(inv.totalKobo)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${INVOICE_STATUS_COLOR[inv.status]}`}>{inv.status}</span>
                {inv.status === 'UNPAID' && (
                  <button
                    onClick={() => pay(inv.id)}
                    disabled={payingId === inv.id}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                  >
                    {payingId === inv.id && <Loader2 className="size-3.5 animate-spin" />} Pay {money(inv.totalKobo)}
                  </button>
                )}
                {inv.status === 'PAID' && (
                  <a
                    href={invoiceReceiptUrl(inv.id)}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
                  >
                    <Download className="size-3.5" /> Receipt
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function StaffSection({ staff, onChanged }: { staff: StaffMember[]; onChanged: () => void }) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [titleInput, setTitleInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startEdit = (member: StaffMember) => {
    setEditingId(member.id)
    setTitleInput(member.title ?? '')
  }

  const save = async (teacherId: string) => {
    setBusy(true)
    setError(null)
    try {
      await setStaffTitle(teacherId, titleInput.trim())
      setEditingId(null)
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-5 rounded-[26px] bg-white p-6">
      <h2 className="font-display text-xl font-bold">Staff</h2>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
      <ul className="mt-4 space-y-3">
        {staff.map((member) => (
          <li key={member.id} className="rounded-2xl bg-cream p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white"><UserRound className="size-4" /></span>
                <div>
                  <p className="text-[14px] font-extrabold">{member.name}</p>
                  <p className="text-[12px] font-bold text-muted">
                    {member.title ?? 'No title set'} · {member.classroomName}
                    {member.phone && ` · ${member.phone}`}
                  </p>
                </div>
              </div>
              {editingId === member.id ? (
                <div className="flex items-center gap-2">
                  <input
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="e.g. Lead Robotics Instructor"
                    className="rounded-2xl border-2 border-transparent bg-white px-3 py-1.5 text-[12px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
                  />
                  <button
                    onClick={() => save(member.id)}
                    disabled={busy}
                    className="whitespace-nowrap rounded-full bg-navy px-3 py-1.5 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                  >
                    {busy ? <Loader2 className="size-3.5 animate-spin" /> : 'Save'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => startEdit(member)}
                  className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
                >
                  Set title
                </button>
              )}
            </div>
            {member.bio && <p className="mt-2 text-[12px] font-semibold text-muted">{member.bio}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}

function PayrollSection({ staff, payroll, onChanged }: { staff: StaffMember[]; payroll: SchoolPayslip[]; onChanged: () => void }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const teacherId = String(form.get('teacherId') ?? '')
    const periodStart = String(form.get('periodStart') ?? '')
    const periodEnd = String(form.get('periodEnd') ?? '')
    const paidAt = String(form.get('paidAt') ?? '')
    const grossNaira = Number(form.get('gross'))
    const deductionsNaira = Number(form.get('deductions') || 0)
    const note = String(form.get('note') ?? '').trim()
    if (!teacherId || !periodStart || !periodEnd || !paidAt || !grossNaira) return
    setBusy(true)
    setError(null)
    try {
      await recordPayslip({
        teacherId,
        periodStart,
        periodEnd,
        paidAt,
        grossKobo: Math.round(grossNaira * 100),
        deductionsKobo: Math.round(deductionsNaira * 100),
        note: note || undefined,
      })
      setOpen(false)
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t record that payslip.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-5 rounded-[26px] bg-white p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Payroll</h2>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cream px-3.5 py-2 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
        >
          <Plus className="size-3.5" strokeWidth={3} /> Record payslip
        </button>
      </div>
      <p className="mt-1 text-[12px] font-semibold text-muted">Salary records for your own books — BrightTwig doesn’t move money or calculate tax/pension.</p>

      {open && (
        <form onSubmit={submit} className="mt-4 rounded-2xl bg-cream p-4">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <select name="teacherId" required defaultValue="" className="rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy">
              <option value="" disabled>Staff member…</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input name="note" placeholder="Note (optional)" className="rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy" />
            <label className="block">
              <span className="text-[12px] font-extrabold text-muted">Period start</span>
              <input name="periodStart" type="date" required className="mt-1 w-full rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy" />
            </label>
            <label className="block">
              <span className="text-[12px] font-extrabold text-muted">Period end</span>
              <input name="periodEnd" type="date" required className="mt-1 w-full rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy" />
            </label>
            <label className="block">
              <span className="text-[12px] font-extrabold text-muted">Gross (₦)</span>
              <input name="gross" type="number" min={0} step="0.01" required className="mt-1 w-full rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy" />
            </label>
            <label className="block">
              <span className="text-[12px] font-extrabold text-muted">Deductions (₦)</span>
              <input name="deductions" type="number" min={0} step="0.01" defaultValue={0} className="mt-1 w-full rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy" />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[12px] font-extrabold text-muted">Paid on</span>
              <input name="paidAt" type="date" required className="mt-1 w-full rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[14px] font-bold text-navy outline-none focus:border-navy" />
            </label>
          </div>
          {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="mt-3 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />} Record
          </button>
        </form>
      )}

      {payroll.length === 0 ? (
        <p className="mt-4 text-[14px] font-semibold text-muted">No payslips recorded yet.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {payroll.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3.5">
              <div>
                <p className="text-[13px] font-extrabold">
                  {p.teacherName} · {new Date(p.periodStart).toLocaleDateString()} – {new Date(p.periodEnd).toLocaleDateString()}
                </p>
                <p className="text-[12px] font-semibold text-muted">
                  Paid {new Date(p.paidAt).toLocaleDateString()}
                  {p.note ? ` · ${p.note}` : ''}
                </p>
              </div>
              <p className="text-[13px] font-extrabold">{money(p.netKobo)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const LEAVE_STATUS_COLOR: Record<string, string> = {
  PENDING: 'bg-sun/20 text-[#92650a]',
  APPROVED: 'bg-leaf/10 text-leaf',
  DECLINED: 'bg-tomato/10 text-tomato',
}

function LeaveSection({ requests, onChanged }: { requests: SchoolLeaveRequest[]; onChanged: () => void }) {
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const decide = async (id: string, approve: boolean) => {
    setBusyId(id)
    setError(null)
    try {
      await (approve ? approveLeave(id) : declineLeave(id))
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t save that.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="mt-5 rounded-[26px] bg-white p-6">
      <h2 className="font-display text-xl font-bold">Leave requests</h2>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
      <ul className="mt-4 space-y-3">
        {requests.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream p-4">
            <div>
              <p className="text-[14px] font-extrabold">{r.teacherName}</p>
              <p className="text-[12px] font-bold text-muted">
                {new Date(r.startDate).toLocaleDateString()} – {new Date(r.endDate).toLocaleDateString()}
                {r.reason && ` · ${r.reason}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${LEAVE_STATUS_COLOR[r.status]}`}>{r.status}</span>
              {r.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => decide(r.id, true)}
                    disabled={busyId === r.id}
                    className="whitespace-nowrap rounded-full bg-leaf px-3 py-1.5 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => decide(r.id, false)}
                    disabled={busyId === r.id}
                    className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[12px] font-extrabold transition-colors duration-150 hover:bg-tomato/10 hover:text-tomato disabled:opacity-60"
                  >
                    Decline
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ClassroomCard({ classroom, onChanged }: { classroom: SchoolClassroom; onChanged: () => void }) {
  const [open, setOpen] = useState(false)
  const [roster, setRoster] = useState<EnrolledChild[] | null>(null)
  const [timetable, setTimetable] = useState<TimetableSlot[] | null>(null)
  const [newCodes, setNewCodes] = useState<{ name: string; familyCode: string }[] | null>(null)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteBusy, setInviteBusy] = useState(false)
  const [inviteSent, setInviteSent] = useState(false)
  const [names, setNames] = useState('')
  const [enrollBusy, setEnrollBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadRoster = () => getClassroomRoster(classroom.id).then(setRoster).catch(() => undefined)
  const loadTimetable = () => getClassroomTimetable(classroom.id).then(setTimetable).catch(() => undefined)

  const toggle = () => {
    setOpen((v) => !v)
    if (!roster) loadRoster()
    if (!timetable) loadTimetable()
  }

  const sendInvite = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setInviteBusy(true)
    setError(null)
    try {
      await inviteTeacher(classroom.id, inviteEmail.trim())
      setInviteSent(true)
      setInviteEmail('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t send that invite.')
    } finally {
      setInviteBusy(false)
    }
  }

  const submitNames = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const list = names.split('\n').map((n) => n.trim()).filter(Boolean)
    if (!list.length) return
    setEnrollBusy(true)
    setError(null)
    try {
      const { children } = await enrollChildren(classroom.id, list)
      setNewCodes(children)
      setNames('')
      loadRoster()
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t enroll those students.')
    } finally {
      setEnrollBusy(false)
    }
  }

  return (
    <div className="rounded-2xl bg-cream p-4">
      <button onClick={toggle} className="flex w-full items-center justify-between gap-3 text-left">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white"><SchoolIcon className="size-4" /></span>
          <div>
            <p className="text-[14px] font-extrabold">{classroom.name}</p>
            <p className="text-[12px] font-bold text-muted">
              Class {classroom.classLevel} · {classroom.teacherName ?? 'No instructor yet'} · {classroom.childCount} student{classroom.childCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>
      </button>

      {open && (
        <div className="mt-4 space-y-4 border-t border-navy/10 pt-4">
          {error && <p className="text-[12px] font-bold text-tomato">{error}</p>}

          {!classroom.teacherName && (
            <div>
              <p className="text-[13px] font-extrabold">Invite an instructor</p>
              {inviteSent ? (
                <p className="mt-1 text-[13px] font-semibold text-leaf">Invite sent.</p>
              ) : (
                <form onSubmit={sendInvite} className="mt-2 flex flex-wrap gap-2">
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="instructor@school.com"
                    required
                    className="min-w-0 flex-1 rounded-2xl border-2 border-transparent bg-white px-4 py-2 text-[13px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
                  />
                  <button
                    type="submit"
                    disabled={inviteBusy}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
                  >
                    {inviteBusy && <Loader2 className="size-3.5 animate-spin" />} Invite
                  </button>
                </form>
              )}
            </div>
          )}

          <div>
            <p className="text-[13px] font-extrabold">Enroll students</p>
            <form onSubmit={submitNames} className="mt-2 space-y-2">
              <textarea
                value={names}
                onChange={(e) => setNames(e.target.value)}
                placeholder={'One name per line, e.g.\nAda Lovelace\nGrace Hopper'}
                rows={3}
                className="w-full rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-[13px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
              />
              <button
                type="submit"
                disabled={enrollBusy}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
              >
                {enrollBusy && <Loader2 className="size-3.5 animate-spin" />} Enroll
              </button>
            </form>

            {newCodes && (
              <div className="mt-3 rounded-2xl bg-white p-3">
                <p className="text-[12px] font-bold text-muted">Hand these family codes to parents for home access:</p>
                <ul className="mt-2 space-y-1">
                  {newCodes.map((c) => (
                    <li key={c.familyCode} className="flex items-center justify-between gap-3 text-[13px] font-semibold">
                      <span>{c.name}</span>
                      <CodeChip code={c.familyCode} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div>
            <p className="text-[13px] font-extrabold">Roster</p>
            {!roster ? (
              <p className="mt-2 text-[13px] font-semibold text-muted">Loading…</p>
            ) : roster.length === 0 ? (
              <p className="mt-2 text-[13px] font-semibold text-muted">No students enrolled yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-navy/5">
                {roster.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="text-[13px] font-bold">{c.name}</span>
                    {c.claimed ? (
                      <span className="rounded-full bg-leaf/10 px-2.5 py-1 text-[11px] font-extrabold text-leaf">Parent linked</span>
                    ) : c.familyCode ? (
                      <CodeChip code={c.familyCode} />
                    ) : (
                      <span className="text-[11px] font-bold text-muted">—</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-[13px] font-extrabold"><Calendar className="size-3.5" /> Timetable</p>
            {!timetable ? (
              <p className="mt-2 text-[13px] font-semibold text-muted">Loading…</p>
            ) : timetable.length === 0 ? (
              <p className="mt-2 text-[13px] font-semibold text-muted">No slots set yet — the instructor can add these from their dashboard.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {timetable.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-[12px] font-bold">
                    <span>
                      {DAY_NAMES[s.dayOfWeek]} · {minutesToClock(s.startMinute)}–{minutesToClock(s.endMinute)}
                      {s.subject ? ` · ${s.subject}` : ''}
                    </span>
                    {s.room && <span className="text-muted">{s.room}</span>}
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

function CodeChip({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code).catch(() => undefined)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cream px-2.5 py-1 font-extrabold tracking-[0.08em] transition-colors duration-150 hover:bg-sun-soft"
    >
      {code} {copied ? <Check className="size-3 text-leaf" strokeWidth={3} /> : <Copy className="size-3" />}
    </button>
  )
}
