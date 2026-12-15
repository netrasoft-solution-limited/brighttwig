import React from 'react'
import { Bell, Flame, Play, Rocket, Smile, Sparkles } from 'lucide-react'

import { Sidebar } from './components/Sidebar'
import { WeekPanel } from './components/WeekPanel'
import { TodayList } from './components/TodayList'
import { IMG } from '../shared/brighttwig/ui'
import type { ChildSummary } from '../lib/auth'

type Tab = 'home' | 'classes' | 'reports' | 'messages' | 'settings'

type Props = Partial<typeof args> & {
  onLogout?: () => void
  onNavigate?: (tab: Tab) => void
  childAvatarUrl?: string | null
  kids?: ChildSummary[]
  selectedChildId?: string
  onSelectChild?: (id: string) => void
  onAddChild?: () => void
  onAvatarUploaded?: (childId: string, url: string) => void
  onKidMode?: () => void
}

export default function Dashboard(props: Props) {
  const {
    state,
    parentName,
    childName,
    childClass,
    streak,
    onLogout,
    onNavigate,
    childAvatarUrl,
    kids,
    selectedChildId,
    onSelectChild,
    onAddChild,
    onAvatarUploaded,
    onKidMode,
  } = { ...args, ...props }
  const cls = CLASS_INFO[(childClass as number) - 1] ?? CLASS_INFO[2]
  const fresh = state === 'new account'
  const sidebarKids: ChildSummary[] = kids ?? [
    { id: 'preview', name: childName, class: childClass as number, streak: streak as number, avatarUrl: childAvatarUrl ?? null },
  ]

  return (
    <div className="flex min-h-full bg-cream font-sans text-navy antialiased lg:h-screen">
      <Sidebar
        kids={sidebarKids}
        selectedChildId={selectedChildId ?? sidebarKids[0]?.id}
        onSelectChild={onSelectChild}
        onAddChild={onAddChild}
        onAvatarUploaded={onAvatarUploaded}
        active="home"
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="min-w-0 flex-1 px-5 pb-28 pt-6 sm:px-8 lg:overflow-y-auto lg:px-10 lg:pb-12 lg:pt-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[14px] font-bold text-muted">Thursday, 14 November</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {fresh ? `Welcome to BrightTwig, ${parentName}!` : `Good evening, ${parentName}`}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onKidMode}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
            >
              <Smile className="size-4" /> Kid mode
            </button>
            {!fresh && (
              <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-tomato px-3.5 py-2 text-[13px] font-extrabold text-white">
                <Flame className="size-4 fill-current" /> {streak}-day streak
              </span>
            )}
            <button aria-label="Notifications" className="relative grid size-10 place-items-center rounded-full bg-white transition-colors duration-150 hover:bg-sun-soft">
              <Bell className="size-[18px]" />
              {!fresh && <span className="absolute right-2 top-2 size-2 rounded-full bg-tomato" />}
            </button>
          </div>
        </header>

        <div className="mt-8 grid gap-5 xl:grid-cols-[1.7fr_1fr]">
          <WeekPanel childName={childName} cls={cls} fresh={fresh} onViewReport={() => onNavigate?.('reports')} />

          <div className="grid content-start gap-5">
            <section className="relative overflow-hidden rounded-[26px] bg-navy p-6 text-white">
              <div className="absolute -right-10 -top-10 size-32 rounded-full bg-white/10" />
              <p className="relative text-[13px] font-bold text-white/70">{fresh ? 'First mission · 15 min' : 'Up next · 20 min'}</p>
              <h2 className="relative mt-1 font-display text-2xl font-bold">{fresh ? 'Meet your mentor' : 'Build a bridge'}</h2>
              <p className="relative mt-2 max-w-[300px] text-[14px] font-semibold text-white/80">
                {fresh
                  ? `A friendly hello and a quick game so ${childName}'s mentor can find the right starting point.`
                  : 'Use paper, tape and five coins to test which bridge shape holds the most weight.'}
              </p>
              <button
                onClick={() => onNavigate?.('classes')}
                className="relative mt-5 flex items-center gap-3 whitespace-nowrap rounded-full bg-sun py-2 pl-5 pr-2 text-[14px] font-extrabold text-navy transition-transform duration-150 hover:-translate-y-px active:scale-[0.98]"
              >
                Start with {childName}
                <span className="grid size-7 place-items-center rounded-full bg-navy text-white"><Play className="size-3 fill-current" /></span>
              </button>
            </section>

            <section className="rounded-[26px] bg-mint p-6">
              <div className="flex items-center gap-3">
                <img src={IMG.mentor} alt="" className="size-11 rounded-2xl object-cover object-[30%_30%]" />
                <div>
                  <p className="text-[14px] font-extrabold">Ms. Rivera</p>
                  <p className="text-[12px] font-bold text-muted">{childName}’s mentor · {fresh ? 'just now' : '2h ago'}</p>
                </div>
              </div>
              <p className="mt-4 text-[15px] font-bold leading-relaxed">
                {fresh
                  ? `Hi ${parentName}! I'm so excited to meet ${childName}. Our first check-in is booked for Monday at 4pm.`
                  : `“Great teamwork today, ${childName}! He explained his tower plan to the group before building. Try asking him why the wide base worked.”`}
              </p>
              <button
                onClick={() => onNavigate?.('messages')}
                className="mt-4 text-[13px] font-extrabold underline decoration-leaf decoration-[3px] underline-offset-4"
              >
                Reply to Ms. Rivera
              </button>
            </section>
          </div>
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.7fr_1fr]">
          <TodayList childName={childName} fresh={fresh} />

          <section className="rounded-[26px] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Badges</h2>
              <span className="text-[13px] font-bold text-muted">{fresh ? '0' : '7'} of 40</span>
            </div>
            {fresh ? (
              <p className="mt-4 text-[14px] font-semibold text-muted">The first badge unlocks after one finished lesson.</p>
            ) : (
              <ul className="mt-5 grid grid-cols-4 gap-3">
                {BADGES.map(({ icon: Icon, name, bg }) => (
                  <li key={name} className="flex flex-col items-center gap-1.5 text-center">
                    <span className={`grid size-12 place-items-center rounded-2xl ${bg}`}><Icon className="size-5" strokeWidth={2.5} /></span>
                    <span className="text-[11px] font-extrabold leading-tight">{name}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

export const args = {
  state: 'default',
  parentName: 'Grace',
  childName: 'Aarav',
  childClass: 3,
  streak: 6,
}

export const argTypes = {
  state: { control: 'radio', options: ['default', 'new account'] },
  parentName: { control: 'text' },
  childName: { control: 'text' },
  childClass: { control: 'range', min: 1, max: 5, step: 1 },
  streak: { control: 'number' },
}

export type ClassInfo = { n: number; name: string; bg: string; text: string }

export const CLASS_INFO: ClassInfo[] = [
  { n: 1, name: 'Tiny Explorers', bg: 'bg-tomato', text: 'text-white' },
  { n: 2, name: 'Star Seekers', bg: 'bg-sun', text: 'text-navy' },
  { n: 3, name: 'Curious Inventors', bg: 'bg-leaf', text: 'text-white' },
  { n: 4, name: 'Bold Adventurers', bg: 'bg-sky', text: 'text-white' },
  { n: 5, name: 'Future Makers', bg: 'bg-navy', text: 'text-white' },
]

const BADGES = [
  { icon: Rocket, name: 'Rocket Builder', bg: 'bg-tomato/15 text-tomato' },
  { icon: Flame, name: '5-day streak', bg: 'bg-sun-soft text-[#c98a00]' },
  { icon: Sparkles, name: 'Bright Reader', bg: 'bg-ice text-sky' },
  { icon: Play, name: 'First Code', bg: 'bg-mint text-leaf' },
]
