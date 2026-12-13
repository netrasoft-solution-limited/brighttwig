import React from 'react'
import { Hammer } from 'lucide-react'
import { IMG, Scallop, Tag, Underline } from './ui'

export function Moments() {
  return (
    <section className="relative bg-cream px-5 py-24 sm:px-10">
      <Scallop color="var(--color-cream)" size={24} />
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Tag icon={<Hammer className="size-4" />}>Real projects</Tag>
            <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              What your child will <Underline color="#bfe8d2">build</Underline>
            </h2>
          </div>
          <p className="max-w-[320px] text-[15px] font-semibold leading-relaxed text-muted">
            A few of the hands-on Arduino and coding projects from our real lesson library.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROJECTS.map((p) => (
            <Project key={p.title} {...p} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Project({ src, level, title, body }: { src: string; level: string; title: string; body: string }) {
  return (
    <article className="overflow-hidden rounded-[22px] bg-white">
      <div className="relative aspect-[4/3]">
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-navy/85 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">{level}</span>
      </div>
      <div className="p-5">
        <p className="font-display text-[17px] font-bold leading-tight">{title}</p>
        <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-muted">{body}</p>
      </div>
    </article>
  )
}

const PROJECTS = [
  { src: IMG.hero, level: 'Class 3', title: 'Blink an LED', body: 'Their first Arduino circuit — wire it up and make a light blink on command.' },
  { src: IMG.blocks, level: 'Class 4', title: 'Traffic light project', body: 'Combine buttons and LEDs into a working mini traffic light.' },
  { src: IMG.focus, level: 'Class 5', title: 'Build a simple alarm', body: 'Wire a sensor to a buzzer to build an alarm that actually goes off.' },
  { src: IMG.girl, level: 'Class 5', title: 'Mini-project: build something', body: 'An open-ended build where they design and code something of their own.' },
]
