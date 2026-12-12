import React from 'react'
import { BarChart3, Heart, Lock, Timer, Smartphone, Star, Trophy, Sparkles, Rocket, Flame, Play, BookOpen, Calculator, FlaskConical, Hammer } from 'lucide-react'
import { Scallop, Tag, Underline } from './ui'

export function ParentApp() {
  return (
    <section className="relative bg-ice px-5 py-24 sm:px-10 lg:py-28">
      <Scallop color="var(--color-ice)" size={24} />
      <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-2">
        <PhoneScene />

        <div>
          <Tag icon={<Smartphone className="size-4" />}>For grown-ups</Tag>
          <h2 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            See every <Underline>little win</Underline>
          </h2>
          <p className="mt-5 max-w-[440px] text-[16px] font-semibold leading-relaxed text-muted">
            The free parent app shows what your child learned today, what they’re proud of, and exactly where a little help goes a long way.
          </p>

          <ul className="mt-9 grid max-w-[520px] gap-x-8 gap-y-6 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, body, tint }) => (
              <li key={title} className="flex items-start gap-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tint}`}>
                  <Icon className="size-[18px]" strokeWidth={2.5} />
                </span>
                <div>
                  <p className="text-[15px] font-extrabold">{title}</p>
                  <p className="mt-0.5 text-[13px] font-semibold text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap gap-3">
            <StoreButton icon={<Play className="size-4 fill-current" />} small="GET IT ON" big="Google Play" />
            <StoreButton icon={<AppleGlyph />} small="Download on the" big="App Store" />
          </div>
          <p className="mt-3 text-[12px] font-bold text-muted">Free with every plan</p>
        </div>
      </div>
    </section>
  )
}

function PhoneScene() {
  return (
    <div className="relative mx-auto h-[520px] w-full max-w-[460px]">
      <div className="absolute left-1/2 top-1/2 size-[340px] -translate-x-[40%] -translate-y-1/2 rounded-full bg-[#e46aa6]" />
      <Star className="absolute left-2 top-6 size-11 fill-sun text-sun" />
      <Trophy className="absolute right-6 top-16 size-12 fill-sun text-[#e5a800]" />
      <Sparkles className="absolute bottom-12 left-14 size-9 fill-sun text-sun" />

      <div className="absolute left-1/2 top-1/2 w-[230px] -translate-x-1/2 -translate-y-1/2 -rotate-[8deg] rounded-[38px] border-[7px] border-navy bg-white p-3 shadow-[0_30px_60px_-20px_rgba(27,42,74,0.45)]">
        <div className="mx-auto mb-2 h-5 w-20 rounded-full bg-navy" />
        <div className="flex items-center justify-between px-1">
          <div>
            <p className="text-[9px] font-bold text-muted">Good evening</p>
            <p className="font-display text-[15px] font-bold leading-tight">Hi, Aarav!</p>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-[10px] font-extrabold">
            <Star className="size-3 fill-sun text-sun" />128
          </span>
        </div>
        <div className="mt-3 rounded-2xl bg-tomato p-3 text-white">
          <p className="flex items-center gap-1.5 text-[12px] font-extrabold"><Flame className="size-3.5 fill-current" />6-day streak</p>
          <p className="text-[9px] font-bold opacity-85">Keep going, superstar!</p>
          <div className="mt-2 flex justify-between">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <span key={i} className={`grid size-[18px] place-items-center rounded-full text-[8px] font-extrabold ${i < 5 ? 'bg-white text-tomato' : i === 5 ? 'bg-sun text-navy' : 'bg-white/25'}`}>{d}</span>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between px-1">
          <p className="text-[11px] font-extrabold">This week</p>
          <p className="text-[9px] font-bold text-sky">See all</p>
        </div>
        <div className="mt-2 space-y-2.5 px-1">
          {PROGRESS.map(({ icon: Icon, label, pct, color }) => (
            <div key={label} className="flex items-center gap-2">
              <Icon className="size-3.5 text-muted" />
              <div className="flex-1">
                <div className="flex justify-between text-[9px] font-extrabold"><span>{label}</span><span>{pct}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-cream"><div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} /></div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-navy p-2.5 text-white">
          <span className="grid size-7 place-items-center rounded-lg bg-tomato"><Hammer className="size-3.5" /></span>
          <div className="flex-1">
            <p className="text-[8px] font-bold opacity-70">Next up · 20 min</p>
            <p className="text-[11px] font-extrabold">Build a bridge</p>
          </div>
          <span className="grid size-6 place-items-center rounded-full bg-sun text-navy"><Play className="size-2.5 fill-current" /></span>
        </div>
        <div className="mt-3 flex justify-around px-2 pb-1">
          <span className="h-2 w-6 rounded-full bg-sun" />
          {[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-cream" />)}
        </div>
      </div>

      <div className="absolute left-0 top-[60%] flex -rotate-[4deg] items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-[0_10px_30px_-10px_rgba(27,42,74,0.3)]">
        <Rocket className="size-4 text-tomato" />
        <div>
          <p className="text-[11px] font-extrabold">New badge unlocked!</p>
          <p className="text-[9px] font-bold text-muted">Rocket Builder</p>
        </div>
      </div>
      <div className="absolute bottom-16 right-0 flex rotate-[6deg] items-start gap-2 rounded-xl bg-white px-3 py-2 shadow-[0_10px_30px_-10px_rgba(27,42,74,0.3)]">
        <Heart className="mt-0.5 size-4 fill-[#e46aa6] text-[#e46aa6]" />
        <div>
          <p className="text-[11px] font-extrabold">“Great teamwork today, Aarav!”</p>
          <p className="text-[9px] font-bold text-muted">Ms. Rivera · Mentor</p>
        </div>
      </div>
    </div>
  )
}

function StoreButton({ icon, small, big }: { icon: React.ReactNode; small: string; big: string }) {
  return (
    <a href="#" className="flex items-center gap-2.5 rounded-xl bg-navy px-4 py-2 text-white transition-colors duration-150 hover:bg-navy-soft">
      {icon}
      <span className="leading-tight">
        <span className="block text-[9px] font-bold opacity-75">{small}</span>
        <span className="block text-[14px] font-extrabold">{big}</span>
      </span>
    </a>
  )
}

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
      <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3-1.5z" />
    </svg>
  )
}

const FEATURES = [
  { icon: BarChart3, title: 'Weekly reports', body: 'Clear progress in every subject.', tint: 'bg-[#fde3ea] text-[#e0457b]' },
  { icon: Timer, title: 'Healthy screen time', body: 'Short sessions, built-in breaks.', tint: 'bg-white text-navy' },
  { icon: Heart, title: 'Mentor messages', body: 'Chat with your child’s mentor.', tint: 'bg-[#fde3ea] text-[#e0457b]' },
  { icon: Lock, title: 'Safe by design', body: 'No ads, no strangers, ever.', tint: 'bg-sun-soft text-[#c98a00]' },
]

const PROGRESS = [
  { icon: BookOpen, label: 'Reading', pct: 82, color: 'bg-tomato' },
  { icon: Calculator, label: 'Maths', pct: 64, color: 'bg-leaf' },
  { icon: FlaskConical, label: 'Science', pct: 90, color: 'bg-sky' },
]
