import React from 'react'
import { Check, Lock } from 'lucide-react'

export function TodayList({ childName, fresh }: { childName: string; fresh: boolean }) {
  const items = fresh ? FRESH : TODAY
  return (
    <section className="rounded-[26px] bg-white p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Today’s path</h2>
        <span className="text-[13px] font-bold text-muted">
          {items.filter((i) => i.status === 'done').length} of {items.length} done
        </span>
      </div>
      <ol className="mt-5">
        {items.map((it, i) => (
          <li key={it.title} className="relative flex gap-4 pb-5 last:pb-0">
            {i < items.length - 1 && <span className="absolute left-[17px] top-9 h-[calc(100%-36px)] w-0.5 bg-cream" />}
            <span
              className={`relative grid size-9 shrink-0 place-items-center rounded-full ${
                it.status === 'done' ? 'bg-leaf text-white' : it.status === 'next' ? 'bg-sun text-navy' : 'bg-cream text-faded'
              }`}
            >
              {it.status === 'done' ? <Check className="size-4" strokeWidth={3.5} /> : it.status === 'locked' ? <Lock className="size-3.5" strokeWidth={3} /> : <span className="text-[13px] font-extrabold">{i + 1}</span>}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className={`text-[15px] font-extrabold ${it.status === 'locked' ? 'text-muted' : ''}`}>{it.title}</p>
                <p className="text-[12px] font-bold text-muted">{it.meta}</p>
              </div>
              <p className="mt-0.5 text-[13px] font-semibold text-muted">{it.body.replace('{name}', childName)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

const TODAY = [
  { title: 'Story time: The Paper Boat', meta: 'Reading · 10 min', body: 'Read aloud with 2 tricky words to practise.', status: 'done' },
  { title: 'Times-table tower', meta: 'Maths · 8 min', body: 'Scored 18 of 20 on the 6× table.', status: 'done' },
  { title: 'Build a bridge', meta: 'Science · 20 min', body: 'Ready when {name} is.', status: 'next' },
  { title: 'Loops with Robo', meta: 'Coding · 12 min', body: 'Unlocks after the bridge.', status: 'locked' },
]

const FRESH = [
  { title: 'Meet your mentor', meta: '15 min', body: 'A quick hello and a starting-point game.', status: 'next' },
  { title: 'First story', meta: 'Reading · 10 min', body: 'Picked once we know {name}’s reading level.', status: 'locked' },
  { title: 'Number warm-up', meta: 'Maths · 8 min', body: 'A playful check of counting and patterns.', status: 'locked' },
]
