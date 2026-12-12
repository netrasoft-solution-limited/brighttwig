import React from 'react'
import { ArrowUpRight } from 'lucide-react'

export const IMG = {
  hero: 'https://cdn.magicpatterns.com/patterns/generated-images/c581eb4e-5d73-48f4-ab5b-4f944e700ecc.jpg',
  blocks: 'https://cdn.magicpatterns.com/patterns/generated-images/3b6ff297-7a6b-43c6-955b-80acb7fcd3b8.jpg',
  mentor: 'https://cdn.magicpatterns.com/patterns/generated-images/078ecda0-7657-4bbf-b665-fad1e19b1ca1.jpg',
  girl: 'https://cdn.magicpatterns.com/patterns/generated-images/4f9621e6-9483-4eec-a203-3b834f7dd047.jpg',
  focus: 'https://cdn.magicpatterns.com/patterns/generated-images/f4b0c3e0-c723-41f5-8a2b-0509a03570b0.jpg',
}

/** Row of round bumps that sits on the top edge of a section, in that section's colour. */
export function Scallop({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 z-10"
      style={{
        top: -size / 2 + 1,
        height: size / 2,
        backgroundImage: `radial-gradient(circle at 50% 100%, ${color} ${size / 2}px, transparent ${size / 2 + 0.5}px)`,
        backgroundSize: `${size}px ${size / 2}px`,
        backgroundRepeat: 'repeat-x',
        backgroundPosition: 'center bottom',
      }}
    />
  )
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

/** Hand-drawn style underline under a word. */
export function Underline({ children, color = 'var(--color-sun)' }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg aria-hidden viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute -bottom-1 left-0 z-0 h-[0.28em] w-full">
        <path d="M3 9 C 50 3, 120 3, 197 7" stroke={color} strokeWidth="9" strokeLinecap="round" fill="none" />
      </svg>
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
