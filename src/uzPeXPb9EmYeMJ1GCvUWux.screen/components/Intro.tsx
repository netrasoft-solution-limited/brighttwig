import React from 'react'
import { ArrowChip, IMG, Scallop, Sun, Tag } from './ui'

export function Intro() {
  return (
    <section className="relative bg-cream px-5 py-24 text-center sm:px-10 lg:py-32">
      <Scallop color="var(--color-cream)" size={24} />
      <Tag icon={<Sun className="size-5" />}>Hello, curious families</Tag>

      <h2 className="mx-auto mt-8 max-w-[880px] font-display text-[34px] font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-[60px]">
        We turn <InlinePhoto src={IMG.blocks} /> playtime into real learning,{' '}
        <span className="text-faded">where every block,</span> story <Burst />{' '}
        <span className="text-faded">and question builds</span> confident <InlinePhoto src={IMG.mentor} /> young minds.
      </h2>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
        <a href="#" className="flex items-center gap-3 whitespace-nowrap rounded-full bg-navy py-3 pl-6 pr-3 text-[15px] font-extrabold text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]">
          Explore classes <ArrowChip className="size-7 bg-white text-navy" />
        </a>
        <a href="#" className="whitespace-nowrap rounded-full bg-sun-soft px-6 py-[15px] text-[15px] font-extrabold text-navy transition-colors duration-150 hover:bg-sun">
          Meet our mentors
        </a>
      </div>
    </section>
  )
}

function InlinePhoto({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt=""
      className="mx-1 inline-block h-[0.85em] w-[1.9em] rounded-full object-cover align-[-0.1em]"
    />
  )
}

function Burst() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className="mx-1 inline-block size-[0.85em] align-[-0.1em]">
      <path
        fill="#f2552c"
        d="M20 1l4.3 5.6 6.9-1.5.6 7 6.4 2.9-3.2 6.3 3.2 6.3-6.4 2.9-.6 7-6.9-1.5L20 41.6l-4.3-5.6-6.9 1.5-.6-7-6.4-2.9 3.2-6.3-3.2-6.3 6.4-2.9.6-7 6.9 1.5z"
        transform="scale(0.95) translate(1 -0.5)"
      />
    </svg>
  )
}
