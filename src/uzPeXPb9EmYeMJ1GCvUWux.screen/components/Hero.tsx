import React, { useState } from 'react'
import { ArrowChip, IMG, Logo } from './ui'

const CLASS_AGES: Record<number, string> = { 1: '5–6', 2: '6–7', 3: '7–8', 4: '8–9', 5: '9–10' }

export function Hero({ onStart, onLogin }: { onStart?: () => void; onLogin?: () => void }) {
  const [picked, setPicked] = useState(3)
  return (
    <section className="relative isolate min-h-[640px] overflow-hidden bg-navy text-white lg:min-h-[720px]">
      <img src={IMG.hero} alt="Two children building a tower of toy bricks together" className="absolute inset-0 -z-20 size-full object-cover object-[70%_center]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(20,24,40,0.82)_0%,rgba(20,24,40,0.55)_40%,rgba(20,24,40,0.1)_75%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-[linear-gradient(0deg,rgba(20,24,40,0.45),transparent)]" />

      <header className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-5 pt-6 sm:px-10 lg:pt-8">
        <Logo light />
        <nav className="hidden items-center gap-8 text-[15px] font-bold text-white/90 md:flex">
          {['Classes', 'Pricing'].map((l) => (
            <a key={l} href="#" className="transition-colors duration-150 hover:text-sun">
              {l}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <button onClick={onLogin} className="whitespace-nowrap text-[14px] font-bold text-white/90 transition-colors duration-150 hover:text-white sm:text-[15px]">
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

        <div className="mt-8 max-w-[380px] rounded-[24px] bg-white p-5 text-navy shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]">
          <p className="text-[13px] font-extrabold">Select your child’s class:</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setPicked(n)}
                className={`flex flex-col items-center rounded-xl border-2 py-2 transition-colors duration-150 ${picked === n ? 'border-tomato bg-tomato/10 text-tomato' : 'border-cream text-navy/60 hover:border-sun-soft'}`}
              >
                <span className="font-display text-[17px] font-bold leading-none">{n}</span>
                <span className="mt-0.5 text-[9px] font-bold leading-none">{CLASS_AGES[n]}</span>
              </button>
            ))}
          </div>
          <button onClick={onStart} className="mt-4 flex w-full items-center justify-center gap-3 rounded-full bg-tomato py-3 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]">
            Start free for Class {picked} <ArrowChip className="size-7 bg-white text-tomato" />
          </button>
        </div>
      </div>
    </section>
  )
}
