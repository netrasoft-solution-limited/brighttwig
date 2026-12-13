import React from 'react'
import { Check, Compass, Home, School } from 'lucide-react'
import { ArrowChip, Scallop, Tag, Underline } from './ui'

export function PathChooser({ onParent, onSchool }: { onParent?: () => void; onSchool?: () => void }) {
  return (
    <section className="relative bg-cream px-5 py-20 text-center sm:px-10 lg:py-24">
      <Scallop color="var(--color-cream)" size={24} />
      <Tag icon={<Compass className="size-4 text-sun" />}>Welcome to BrightTwig</Tag>
      <h2 className="mx-auto mt-5 max-w-[640px] font-display text-[32px] font-bold leading-[1.15] tracking-tight sm:text-5xl">
        Which brings you <Underline>here</Underline> today?
      </h2>

      <div className="mx-auto mt-14 grid max-w-[920px] items-start gap-6 text-left md:grid-cols-2">
        <Path
          icon={<Home className="size-7 text-white" />}
          head="bg-tomato text-white"
          name="For Parents"
          sub="Tech skills for your kid, at home"
          copy="Live coding, Arduino and tech sessions taught by our own tutors, alongside reading, math and more, in a safe, ad-free space."
          features={['Taught by BrightTwig’s own tutors', 'Weekly progress reports', 'Start free, cancel any time']}
          cta="Start free trial"
          ctaClass="bg-tomato text-white"
          chip="bg-white text-tomato"
          onClick={onParent}
        />
        <Path
          icon={<School className="size-7 text-white" />}
          head="bg-navy text-white"
          name="For Schools"
          sub="School management, built in"
          copy="Enroll your students into hands-on coding, robotics and Arduino classes, fully managed from attendance to report cards."
          features={['Attendance, grading & timetables', 'Staff tools & leave tracking', 'Billing & invoicing built in']}
          cta="Start for your school"
          ctaClass="bg-navy text-white"
          chip="bg-white text-navy"
          onClick={onSchool}
        />
      </div>
    </section>
  )
}

function Path(p: {
  icon: React.ReactNode
  head: string
  name: string
  sub: string
  copy: string
  features: string[]
  cta: string
  ctaClass: string
  chip: string
  onClick?: () => void
}) {
  return (
    <article className="flex h-full flex-col rounded-[26px] bg-white p-2 shadow-[0_24px_50px_-24px_rgba(27,42,74,0.2)]">
      <div className={`relative overflow-hidden rounded-[20px] p-6 ${p.head}`}>
        <div className="absolute -right-8 -top-8 size-28 rounded-full bg-white/15" />
        <div className="relative">
          <span className="grid size-12 place-items-center rounded-full bg-white/15">{p.icon}</span>
          <h3 className="mt-4 font-display text-2xl font-bold">{p.name}</h3>
          <p className="text-[13px] font-bold opacity-80">{p.sub}</p>
        </div>
      </div>
      <div className="flex-1 px-4 py-6">
        <p className="text-[14px] font-semibold leading-relaxed text-navy/80">{p.copy}</p>
        <ul className="mt-5 space-y-3">
          {p.features.map((f) => (
            <li key={f} className="flex items-center gap-2.5 text-[14px] font-bold">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-sun-soft text-navy"><Check className="size-3" strokeWidth={3.5} /></span>
              {f}
            </li>
          ))}
        </ul>
      </div>
      <a
        href="#"
        onClick={(e) => { e.preventDefault(); p.onClick?.() }}
        className={`mx-4 mb-4 mt-auto flex items-center justify-between rounded-full py-2.5 pl-5 pr-2.5 text-[14px] font-extrabold transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] ${p.ctaClass}`}
      >
        {p.cta}
        <ArrowChip className={`size-7 ${p.chip}`} />
      </a>
    </article>
  )
}
