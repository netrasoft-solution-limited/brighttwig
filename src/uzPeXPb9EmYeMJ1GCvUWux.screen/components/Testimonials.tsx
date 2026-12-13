import React, { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Heart, MessageCircle, Quote, Star } from 'lucide-react'
import { Scallop, Tag, Underline } from './ui'

export function Testimonials() {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  const q = QUOTES[i]
  const go = (d: number) => setI((v) => (v + d + QUOTES.length) % QUOTES.length)

  return (
    <section className="relative bg-cream px-5 py-24 sm:px-10">
      <Scallop color="var(--color-cream)" size={24} />
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Tag icon={<Heart className="size-4 fill-rose-400 text-rose-400" />}>Happy families</Tag>
            <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Loved at home & <Underline color="#bfe8d2">in class</Underline>
            </h2>
          </div>
          <p className="max-w-[320px] text-[15px] font-semibold leading-relaxed text-muted">
            Parents and teachers tell us the same thing: children ask to come back.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="relative flex min-h-[340px] flex-col overflow-hidden rounded-[26px] bg-sun p-7 sm:p-9">
            <div className="absolute -bottom-24 -right-16 size-64 rounded-full bg-white/25" />
            <div className="flex items-start justify-between">
              <Quote className="size-10 fill-navy text-navy" />
              <span className="grid size-14 place-items-center rounded-full bg-white"><MessageCircle className="size-6 text-tomato" strokeWidth={2.25} /></span>
            </div>
            <div className="relative mt-5 flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={i}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                >
                  <p className="max-w-[520px] font-display text-2xl font-semibold leading-snug sm:text-[28px]">{q.text}</p>
                  <div className="mt-7 flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-navy text-[13px] font-extrabold text-white">{q.initials}</span>
                    <div>
                      <p className="text-[14px] font-extrabold">{q.name}</p>
                      <p className="text-[12px] font-bold text-navy/70">{q.role}</p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="relative mt-6 flex items-center justify-between">
              <div className="flex gap-1.5">
                {QUOTES.map((_, k) => (
                  <span key={k} className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${k === i ? 'w-6 bg-navy' : 'w-1.5 bg-navy/30'}`} />
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => go(-1)} aria-label="Previous" className="grid size-9 place-items-center rounded-full bg-navy text-white transition-transform duration-150 active:scale-95"><ChevronLeft className="size-4" /></button>
                <button onClick={() => go(1)} aria-label="Next" className="grid size-9 place-items-center rounded-full bg-navy text-white transition-transform duration-150 active:scale-95"><ChevronRight className="size-4" /></button>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[26px] bg-navy p-7 text-white">
              <div className="flex items-center gap-4">
                <span className="font-display text-6xl font-bold leading-none">4.9</span>
                <div>
                  <div className="flex gap-0.5">{[0, 1, 2, 3, 4].map((k) => <Star key={k} className="size-4 fill-amber-400 text-amber-400" />)}</div>
                  <p className="mt-1 text-[12px] font-bold text-white/70">from 2,300+ family reviews</p>
                </div>
              </div>
              <div className="mt-6 space-y-2.5">
                {[[5, 92], [4, 6], [3, 2]].map(([s, p]) => (
                  <div key={s} className="flex items-center gap-3 text-[12px] font-extrabold">
                    <span className="w-7">{s} ★</span>
                    <div className="h-1.5 flex-1 rounded-full bg-white/15"><div className="h-full rounded-full bg-amber-400" style={{ width: `${p}%` }} /></div>
                    <span className="w-8 text-right text-white/80">{p}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-[26px] bg-mint p-7">
              <p className="text-[15px] font-bold leading-relaxed">“The class-by-class paths save me hours. My Class 4 group loves the building missions.”</p>
              <div className="mt-6 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-navy text-[13px] font-extrabold text-white">DO</span>
                <div>
                  <p className="text-[14px] font-extrabold">Mr. Daniel O.</p>
                  <p className="text-[12px] font-bold text-muted">Primary school teacher</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const QUOTES = [
  { text: 'The weekly report tells me exactly what she learned and what to practise. It feels like a real partnership.', initials: 'GL', name: 'Grace L.', role: 'Mum of a Class 3 maker' },
  { text: 'He used to dread maths. Now he times his own tables practice and tells us his streak at dinner.', initials: 'RK', name: 'Rahul K.', role: 'Dad of a Class 4 adventurer' },
  { text: 'Short, playful sessions that actually stick. Our twins argue over whose turn it is.', initials: 'SM', name: 'Sofia M.', role: 'Mum of two Class 1 explorers' },
  { text: 'The mentor check-ins caught a reading gap early. Three months later she reads to her little brother.', initials: 'AT', name: 'Amara T.', role: 'Mum of a Class 2 seeker' },
]
