import React from 'react'
import { ArrowUpRight } from 'lucide-react'

export const IMG = {
  hero: 'https://wakatrade.publit.io/file/brighttwig-hero.jpg',
  blocks: 'https://wakatrade.publit.io/file/brighttwig-blocks.jpg',
  mentor: 'https://wakatrade.publit.io/file/brighttwig-mentor.jpg',
  girl: 'https://wakatrade.publit.io/file/brighttwig-girl.jpg',
  focus: 'https://wakatrade.publit.io/file/brighttwig-focus.jpg',
}

/** No-op: the landing page's section seams are now plain colour blocks, not scalloped bumps. */
export function Scallop(_props: { color: string; size?: number }) {
  return null
}

/** Small tag that names a section. */
export function Tag({ icon, children, className = '' }: { icon: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] font-bold text-navy shadow-[0_1px_0_rgba(27,42,74,0.06)] ${className}`}>
      <span className="grid size-5 place-items-center text-sm">{icon}</span>
      {children}
    </span>
  )
}

/** Flat colour highlight under a word, in place of a hand-drawn underline. */
export function Underline({ children, color = 'var(--color-sun-soft)' }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="relative inline-block whitespace-nowrap px-1" style={{ background: color, borderRadius: 6 }}>
      {children}
    </span>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#" className={`flex items-center gap-2 font-display text-2xl font-bold tracking-tight ${light ? 'text-white' : 'text-navy'}`}>
      <Sun className="size-8" />
      <span>
        brighttwig<span className="text-sun">.</span>
      </span>
    </a>
  )
}

export function Sun({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <g fill="#fbc531">
        {Array.from({ length: 10 }).map((_, i) => (
          <circle key={i} cx={20 + 14 * Math.cos((i * Math.PI) / 5)} cy={20 + 14 * Math.sin((i * Math.PI) / 5)} r="6" />
        ))}
        <circle cx="20" cy="20" r="14" />
      </g>
      <circle cx="15.5" cy="18" r="1.8" fill="#1b2a4a" />
      <circle cx="24.5" cy="18" r="1.8" fill="#1b2a4a" />
      <path d="M15 23 Q20 27.5 25 23" stroke="#1b2a4a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="12.5" cy="22.5" r="1.6" fill="#f2552c" opacity=".5" />
      <circle cx="27.5" cy="22.5" r="1.6" fill="#f2552c" opacity=".5" />
    </svg>
  )
}

/** Round arrow chip used inside buttons. */
export function ArrowChip({ className = 'bg-navy text-white' }: { className?: string }) {
  return (
    <span className={`grid size-6 shrink-0 place-items-center rounded-full ${className}`}>
      <ArrowUpRight className="size-3.5" strokeWidth={2.75} />
    </span>
  )
}
