import React from 'react'
import { Camera } from 'lucide-react'
import { IMG, Scallop, Tag, Underline } from './ui'

export function Moments() {
  return (
    <section className="relative bg-cream px-5 py-24 sm:px-10">
      <Scallop color="var(--color-cream)" size={24} />
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Tag icon={<Camera className="size-4" />}>Moments</Tag>
            <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              A peek inside our <Underline color="#bfe8d2">classrooms</Underline>
            </h2>
          </div>
          <p className="max-w-[320px] text-[15px] font-semibold leading-relaxed text-muted">
            Real moments of focus, teamwork and laughter from BrightTwig classes and clubs.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:h-[480px] lg:grid-cols-[1.3fr_1fr_1fr] lg:grid-rows-2">
          <Photo src={IMG.blocks} label="Teamwork tower · Class 1" className="aspect-[4/3] sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:aspect-auto" />
          <Photo src={IMG.mentor} label="Check-in time" className="aspect-[4/3] lg:aspect-auto" />
          <div className="flex min-h-[200px] flex-col justify-between rounded-[22px] bg-sun p-6">
            <p className="font-display text-xl font-semibold leading-snug">“I built a bridge and it didn’t fall down!”</p>
            <p className="text-[13px] font-bold text-navy/70">— Leo, 6, Class 1</p>
          </div>
          <div className="flex min-h-[200px] flex-col justify-between rounded-[22px] bg-sky p-6 text-white">
            <p className="font-display text-xl font-semibold leading-snug">Every child learns differently. We plan for that.</p>
            <p className="text-[13px] font-bold text-white/80">— BrightTwig teaching promise</p>
          </div>
          <Photo src={IMG.focus} label="Deep focus" className="aspect-[4/3] lg:aspect-auto" />
        </div>
      </div>
    </section>
  )
}

function Photo({ src, label, className = '' }: { src: string; label: string; className?: string }) {
  return (
    <figure className={`relative overflow-hidden rounded-[22px] ${className}`}>
      <img src={src} alt={label} className="absolute inset-0 size-full object-cover" />
      <figcaption className="absolute bottom-3 left-3 rounded-full bg-navy/85 px-3 py-1 text-[12px] font-bold text-white backdrop-blur-sm">
        {label}
      </figcaption>
    </figure>
  )
}
