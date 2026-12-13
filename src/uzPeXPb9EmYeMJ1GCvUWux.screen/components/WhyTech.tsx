import React from 'react'
import { Brain, Puzzle, Rocket, Wrench } from 'lucide-react'
import { Underline } from './ui'

export function WhyTech() {
  return (
    <section className="relative bg-navy px-5 py-24 text-white sm:px-10 lg:py-28">
      <div className="mx-auto max-w-[1200px] text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-bold">
          <span className="grid size-5 place-items-center text-sm"><Brain className="size-4 text-tomato" /></span>
          Why coding & Arduino?
        </span>
        <h2 className="mx-auto mt-5 max-w-[700px] font-display text-4xl font-bold tracking-tight sm:text-5xl">
          The skills that <Underline color="var(--color-tomato)">stick with them</Underline> for life
        </h2>
        <p className="mx-auto mt-5 max-w-[560px] text-[15px] font-semibold leading-relaxed text-white/70">
          Building a real circuit or fixing a line of code that won’t run teaches kids something worksheets can’t: how to break a big problem into small ones, try again, and finish what they started.
        </p>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-[22px] bg-white/5 p-6 text-left">
              <span className="grid size-11 place-items-center rounded-xl bg-tomato/20 text-tomato">
                <Icon className="size-5" />
              </span>
              <p className="mt-4 text-[15px] font-extrabold">{title}</p>
              <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-white/60">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const SKILLS = [
  { icon: Puzzle, title: 'Problem solving', body: 'Every lesson is a small puzzle to work through, step by step.' },
  { icon: Brain, title: 'Logical thinking', body: 'Loops, conditions and sequences, taught through hands-on builds.' },
  { icon: Wrench, title: 'Grit', body: 'Circuits don’t always work first try. Debugging is part of the lesson.' },
  { icon: Rocket, title: 'Confidence', body: 'Finishing a real project they built themselves, on their own terms.' },
]
