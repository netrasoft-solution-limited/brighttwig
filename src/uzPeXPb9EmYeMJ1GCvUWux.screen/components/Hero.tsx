import React from 'react'
import { Play } from 'lucide-react'
import { ArrowChip, IMG, Logo } from './ui'

export function Hero({ onStart, onLogin }: { onStart?: () => void; onLogin?: () => void }) {
  return (
    <section className="relative isolate min-h-[640px] overflow-hidden bg-navy text-white lg:min-h-[720px]">
      <img src={IMG.hero} alt="Two children building a tower of toy bricks together" className="absolute inset-0 -z-20 size-full object-cover object-[70%_center]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(20,24,40,0.82)_0%,rgba(20,24,40,0.55)_40%,rgba(20,24,40,0.1)_75%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-[linear-gradient(0deg,rgba(20,24,40,0.45),transparent)]" />

      <header className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-5 pt-6 sm:px-10 lg:pt-8">
        <Logo light />
        <nav className="hidden items-center gap-8 text-[15px] font-bold text-white/90 md:flex">
          {['Classes', 'Subjects', 'Mentors', 'Clubs', 'Pricing'].map((l) => (
            <a key={l} href="#" className="transition-colors duration-150 hover:text-sun">
              {l}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <button onClick={onLogin} className="hidden text-[15px] font-bold text-white/90 transition-colors duration-150 hover:text-white sm:block">
            Log in
          </button>
          <button onClick={onStart} className="flex items-center gap-2.5 whitespace-nowrap rounded-full bg-sun py-2 pl-5 pr-2 text-[15px] font-extrabold text-navy transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]">
            Start free <ArrowChip />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-5 pb-28 pt-16 sm:px-10 lg:pt-24">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1.5 pl-1.5 pr-3.5 text-[13px] font-bold backdrop-blur-sm">
          <span className="grid size-5 place-items-center rounded-full bg-sun text-[10px]">★</span>
          For Class 1 – 5 · ages 5 to 10
        </span>

        <h1 className="mt-5 font-display text-[44px] font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-[72px]">
          Little hands,
          <br />
          <span className="mr-3 inline-block rounded-2xl bg-sun px-2.5 leading-[1.05] text-navy">big</span>
          ideas,
          <br />
          <span className="text-sun">bright futures.</span>
        </h1>

        <p className="mt-6 max-w-[420px] text-[16px] font-semibold leading-relaxed text-white/90 sm:text-[17px]">
          Hands-on lessons, caring mentors and playful projects that help young learners read, build, wonder and grow, one happy day at a time.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button onClick={onStart} className="flex items-center gap-3 whitespace-nowrap rounded-full bg-sun py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-navy transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]">
            Start free trial <ArrowChip className="size-7 bg-navy text-white" />
          </button>
          <a href="#" className="flex items-center gap-3 whitespace-nowrap rounded-full bg-white/15 py-2.5 pl-6 pr-2.5 text-[15px] font-extrabold text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/25">
            Watch our story
            <span className="grid size-7 place-items-center rounded-full bg-white text-navy">
              <Play className="size-3 fill-current" />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
