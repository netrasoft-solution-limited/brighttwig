import React, { useEffect, useState } from 'react'
import { Check, Tag as TagIcon, Rocket, Home, School } from 'lucide-react'
import { ArrowChip, Scallop, Sun, Tag, Underline } from './ui'

type Billing = 'monthly' | 'yearly'

export function Pricing({ initialBilling = 'monthly', onStart, onSchool }: { initialBilling?: Billing; onStart?: () => void; onSchool?: () => void }) {
  const [billing, setBilling] = useState<Billing>(initialBilling)
  useEffect(() => setBilling(initialBilling), [initialBilling])
  const family = billing === 'monthly' ? 12 : 9.6

  return (
    <section className="relative bg-peach px-5 pb-24 pt-24 text-center sm:px-10 lg:pt-28">
      <Scallop color="var(--color-peach)" size={24} />
      <Tag icon={<TagIcon className="size-3.5 text-tomato" />}>Simple plans</Tag>
      <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Pick the plan that <Underline>fits</Underline>
      </h2>

      <div className="mt-8 inline-flex rounded-full bg-white p-1 text-[13px] font-extrabold">
        {(['monthly', 'yearly'] as const).map((b) => (
          <button
            key={b}
            onClick={() => setBilling(b)}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 capitalize transition-colors duration-150 ${billing === b ? 'bg-navy text-white' : 'text-navy'}`}
          >
            {b}
            {b === 'yearly' && <span className="rounded-full bg-[#cdeedd] px-1.5 py-0.5 text-[10px] text-leaf">save 20%</span>}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-16 grid max-w-[1080px] items-start gap-5 text-left md:grid-cols-3">
        <Plan
          icon={<Rocket className="size-7 text-tomato" />}
          name="Explorer"
          sub="Try everything, free"
          price="$0"
          unit="no card needed"
          head="bg-sun text-navy"
          features={['All classes & subjects', 'Parent dashboard & weekly report', 'Message your child’s teacher']}
          check="bg-sun text-navy"
          cta="Start free"
          ctaClass="bg-cream text-navy"
          chip="bg-navy text-white"
          onClick={onStart}
        />
        <div className="relative md:-mt-4">
          <span className="absolute -top-7 left-1/2 z-10 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-peach"><Sun className="size-12" /></span>
          <Plan
            icon={<Home className="size-7 text-tomato" />}
            name="Family"
            sub="Up to 3 children"
            price={`$${family % 1 ? family.toFixed(2) : family}`}
            unit="/ month · coming soon"
            head="bg-navy text-white"
            badge="Coming soon"
            features={['Everything in Explorer', 'Unlimited children', 'Priority teacher messaging']}
            check="bg-sun text-navy"
            cta="Use it free for now"
            ctaClass="bg-tomato text-white"
            chip="bg-white text-tomato"
            onClick={onStart}
            raised
          />
        </div>
        <Plan
          icon={<School className="size-7 text-white" />}
          name="School"
          sub="For classrooms & teachers"
          price="Custom"
          head="bg-leaf text-white"
          features={['Attendance, grading & timetables', 'Staff tools & invoicing', 'Class dashboards']}
          check="bg-[#cdeedd] text-leaf"
          cta="Talk to us"
          ctaClass="bg-navy text-white"
          chip="bg-white text-navy"
          onClick={onSchool}
        />
      </div>

      <ul className="mx-auto mt-12 flex max-w-[800px] flex-wrap justify-center gap-2">
        {['No ads', 'No card needed', 'Safe for kids', 'Works on any device', 'Free for teachers'].map((t) => (
          <li key={t} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-extrabold">
            <span className="grid size-4 place-items-center rounded-full bg-leaf text-white"><Check className="size-2.5" strokeWidth={4} /></span>
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12px] font-bold text-muted">Sample prices for review.</p>
    </section>
  )
}

function Plan(p: {
  icon: React.ReactNode
  name: string
  sub: string
  price: string
  unit?: string
  head: string
  badge?: string
  features: string[]
  check: string
  cta: string
  ctaClass: string
  chip: string
  raised?: boolean
  onClick?: () => void
}) {
  return (
    <article className={`flex h-full flex-col rounded-[26px] bg-white p-2 ${p.raised ? 'shadow-[0_24px_50px_-24px_rgba(27,42,74,0.35)]' : ''}`}>
      <div className={`relative overflow-hidden rounded-[20px] p-6 ${p.head}`}>
        <div className="absolute -right-8 -top-8 size-28 rounded-full bg-white/15" />
        {p.badge && <span className="absolute right-4 top-4 rounded-full bg-sun px-2.5 py-1 text-[11px] font-extrabold text-navy">{p.badge}</span>}
        <div className="relative">
          {p.icon}
          <h3 className="mt-3 font-display text-2xl font-bold">{p.name}</h3>
          <p className="text-[13px] font-bold opacity-80">{p.sub}</p>
          <p className="mt-5 flex items-baseline gap-1.5">
            <span className="font-display text-5xl font-bold">{p.price}</span>
            {p.unit && <span className="text-[13px] font-bold opacity-80">{p.unit}</span>}
          </p>
        </div>
      </div>
      <ul className="flex-1 space-y-3 px-4 py-6">
        {p.features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-[14px] font-bold">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full ${p.check}`}><Check className="size-3" strokeWidth={3.5} /></span>
            {f}
          </li>
        ))}
      </ul>
      <a href="#" onClick={(e) => { if (p.onClick) { e.preventDefault(); p.onClick() } }} className={`flex items-center justify-between rounded-full py-2.5 pl-5 pr-2.5 text-[14px] font-extrabold transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] ${p.ctaClass}`}>
        {p.cta}
        <ArrowChip className={`size-7 ${p.chip}`} />
      </a>
    </article>
  )
}
