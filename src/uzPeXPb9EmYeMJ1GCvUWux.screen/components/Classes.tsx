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
            <Tag icon={<Sprout className="size-4 text-leaf" />}>Five colour worlds</Tag>
            <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              A class that grows <Underline>with them</Underline>
            </h2>
          </div>
          <p className="max-w-[340px] text-[15px] font-semibold leading-relaxed text-muted">
            Each class has its own colour, characters and pace, so a Class 1 explorer and a Class 5 maker both feel right at home.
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
    <div className="absolute -bottom-6 left-3 flex size-[52px] flex-col items-center justify-center rounded-2xl bg-white leading-none shadow-[0_6px_16px_-6px_rgba(11,18,32,0.25)]">
      <span className={`font-display text-[9px] font-semibold uppercase tracking-wide text-navy/60`}>class</span>
      <span className={`font-display text-[22px] font-bold ${color}`}>{n}</span>
    </div>
  )
}

const CLASSES = [
  { name: 'Tiny Explorers', meta: 'Ages 5–6 · 15 min a day', topics: ['Letter sounds', 'Counting to 100', 'Shapes & colours'], img: IMG.focus, bg: 'bg-tomato', text: 'text-white', badgeText: 'text-tomato', chip: 'bg-white text-tomato' },
  { name: 'Star Seekers', meta: 'Ages 6–7 · 20 min a day', topics: ['Story reading', 'Add & subtract', 'Plants & animals'], img: IMG.blocks, bg: 'bg-sun', text: 'text-navy', badgeText: 'text-[#e5a800]', chip: 'bg-navy text-white' },
  { name: 'Curious Inventors', meta: 'Ages 7–8 · 25 min a day', topics: ['Times tables', 'Simple machines', 'First coding'], img: IMG.hero, bg: 'bg-leaf', text: 'text-white', badgeText: 'text-leaf', chip: 'bg-white text-leaf' },
  { name: 'Bold Adventurers', meta: 'Ages 8–9 · 30 min a day', topics: ['Fractions', 'Our solar system', 'Maps & places'], img: IMG.girl, bg: 'bg-sky', text: 'text-white', badgeText: 'text-sky', chip: 'bg-white text-sky' },
  { name: 'Future Makers', meta: 'Ages 9–10 · 35 min a day', topics: ['Decimals & data', 'Build a game', 'Public speaking'], img: IMG.mentor, bg: 'bg-navy', text: 'text-white', badgeText: 'text-sun', chip: 'bg-white text-navy' },
]
