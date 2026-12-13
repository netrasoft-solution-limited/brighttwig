import React from 'react'
import { Sprout } from 'lucide-react'
import { ArrowChip, IMG, Scallop, Tag, Underline } from './ui'

export function Classes() {
  return (
    <section className="relative bg-mint px-5 pb-24 pt-24 sm:px-10 lg:pt-28">
      <Scallop color="var(--color-mint)" size={24} />
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Tag icon={<Sprout className="size-4 text-leaf" />}>Five tech stages</Tag>
            <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              A class that grows <Underline>with them</Underline>
            </h2>
          </div>
          <p className="max-w-[340px] text-[15px] font-semibold leading-relaxed text-muted">
            Starts with the pattern and logic skills every coder needs, then builds up to real coding and Arduino projects by Class 3.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CLASSES.map((c, i) => (
            <article key={c.name} className={`group flex flex-col rounded-[22px] p-2 pb-4 ${c.bg} ${c.text}`}>
              <div className="relative">
                <img src={c.img} alt="" className="aspect-[4/3] w-full rounded-[16px] object-cover lg:aspect-[5/4]" />
                <ClassBadge n={i + 1} color={c.badgeText} />
              </div>
              <div className="flex flex-1 flex-col px-3 pt-8">
                <h3 className="font-display text-[22px] font-bold leading-tight">{c.name}</h3>
                <p className="mt-1 text-[13px] font-bold opacity-80">{c.meta}</p>
                <ul className="mt-5 space-y-2.5 text-[14px] font-bold">
                  {c.topics.map((t) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <span className="size-1.5 rounded-full bg-current opacity-60" />
                      {t}
                    </li>
                  ))}
                </ul>
                <a href="#" className="mt-auto flex items-center justify-between pt-8 text-[15px] font-extrabold">
                  Explore
                  <ArrowChip className={`size-8 transition-transform duration-150 group-hover:rotate-45 ${c.chip}`} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function ClassBadge({ n, color }: { n: number; color: string }) {
  return (
    <div className="absolute -bottom-7 left-3 grid size-[60px] place-items-center">
      <svg viewBox="0 0 60 60" className="absolute inset-0" aria-hidden>
        <path
          fill="#fff"
          d="M30 2l5 4.5 6.5-1.8 2.6 6.2 6.6 1.3-.4 6.7 5.6 3.8-3 6 3 6-5.6 3.8.4 6.7-6.6 1.3-2.6 6.2-6.5-1.8L30 58l-5-4.5-6.5 1.8-2.6-6.2-6.6-1.3.4-6.7-5.6-3.8 3-6-3-6 5.6-3.8-.4-6.7 6.6-1.3 2.6-6.2 6.5 1.8z"
        />
      </svg>
      <div className={`relative -mt-1 flex flex-col items-center leading-none ${color}`}>
        <span className="font-display text-[10px] font-semibold text-navy">class</span>
        <span className="font-display text-[26px] font-bold">{n}</span>
      </div>
    </div>
  )
}

const CLASSES = [
  { name: 'Tiny Explorers', meta: 'Ages 5–6 · 15 min a day', topics: ['Shapes & patterns', 'Counting to 100', 'Colours'], img: IMG.focus, bg: 'bg-tomato', text: 'text-white', badgeText: 'text-tomato', chip: 'bg-white text-tomato' },
  { name: 'Star Seekers', meta: 'Ages 6–7 · 20 min a day', topics: ['Add & subtract', 'Story reading', 'Plants & animals'], img: IMG.blocks, bg: 'bg-sun', text: 'text-navy', badgeText: 'text-[#e5a800]', chip: 'bg-navy text-white' },
  { name: 'Curious Inventors', meta: 'Ages 7–8 · 25 min a day', topics: ['Intro to coding', 'Meet your Arduino', 'Blink an LED'], img: IMG.hero, bg: 'bg-leaf', text: 'text-white', badgeText: 'text-leaf', chip: 'bg-white text-leaf' },
  { name: 'Bold Adventurers', meta: 'Ages 8–9 · 30 min a day', topics: ['Loops', 'Button-controlled light', 'Traffic light project'], img: IMG.girl, bg: 'bg-sky', text: 'text-white', badgeText: 'text-sky', chip: 'bg-white text-sky' },
  { name: 'Future Makers', meta: 'Ages 9–10 · 35 min a day', topics: ['Variables', 'Reading a sensor', 'Build a simple alarm'], img: IMG.mentor, bg: 'bg-navy', text: 'text-white', badgeText: 'text-sun', chip: 'bg-white text-navy' },
]
