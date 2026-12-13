import React, { useRef, useState } from 'react'
import { BarChart3, BookOpen, Camera, Home, Loader2, LogOut, MessageCircle, Settings } from 'lucide-react'
import { Logo } from '../../shared/brighttwig/ui'
import { uploadChildAvatar } from '../../lib/upload'
import type { ClassInfo } from '../index'

export function Sidebar({
  childName,
  cls,
  avatarUrl,
  active = 'home',
  onNavigate,
  onLogout,
}: {
  childName: string
  cls: ClassInfo
  avatarUrl?: string | null
  active?: 'home' | 'classes' | 'reports'
  onNavigate?: (tab: 'home' | 'classes' | 'reports') => void
  onLogout?: () => void
}) {
  const [photo, setPhoto] = useState(avatarUrl ?? null)
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const pickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const { url } = await uploadChildAvatar(file)
      setPhoto(url)
    } catch {
      // The avatar is a nice-to-have; a failed upload just leaves the old photo in place.
    } finally {
      setUploading(false)
    }
  }
  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-navy/5 bg-white px-5 py-7 lg:flex">
        <Logo />
        <nav className="mt-10 space-y-1">
          {NAV.map(({ icon: Icon, label, tab }) => {
            const on = tab === active
            const itemClass = `flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14px] font-extrabold transition-colors duration-150 ${on ? 'bg-sun text-navy' : 'text-muted hover:bg-cream hover:text-navy'}`
            const content = (
              <>
                <Icon className="size-[18px]" strokeWidth={2.5} />
                {label}
                {label === 'Messages' && <span className="ml-auto rounded-full bg-tomato px-1.5 text-[11px] text-white">1</span>}
              </>
            )
            return tab ? (
              <button key={label} onClick={() => onNavigate?.(tab)} className={itemClass}>
                {content}
              </button>
            ) : (
              <a key={label} href="#" className={itemClass}>
                {content}
              </a>
            )
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="rounded-[20px] bg-cream p-3">
            <p className="px-1 text-[11px] font-extrabold text-muted">Learner</p>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                aria-label="Change photo"
                className="group relative size-10 shrink-0 overflow-hidden rounded-2xl"
              >
                {photo ? (
                  <img src={photo} alt="" className="size-full object-cover" />
                ) : (
                  <span className={`grid size-full place-items-center font-display text-lg font-bold ${cls.bg} ${cls.text}`}>{cls.n}</span>
                )}
                <span className="absolute inset-0 grid place-items-center bg-navy/0 opacity-0 transition-opacity duration-150 group-hover:bg-navy/50 group-hover:opacity-100">
                  {uploading ? <Loader2 className="size-4 animate-spin text-white" /> : <Camera className="size-4 text-white" />}
                </span>
              </button>
              <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickPhoto} className="hidden" />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-extrabold">{childName}</p>
                <p className="truncate text-[12px] font-bold text-muted">{cls.name}</p>
              </div>
            </div>
            <button className="mt-3 w-full rounded-full bg-white py-2 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft">+ Add a child</button>
          </div>
          <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14px] font-extrabold text-muted transition-colors duration-150 hover:bg-cream hover:text-navy">
            <LogOut className="size-[18px]" strokeWidth={2.5} /> Log out
          </button>
        </div>
      </aside>

      {/* Phone/tablet top bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-navy/5 bg-white px-2 py-2 lg:hidden">
        {NAV.slice(0, 4).map(({ icon: Icon, label, tab }) => {
          const on = tab === active
          return (
            <button
              key={label}
              onClick={tab ? () => onNavigate?.(tab) : undefined}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-extrabold ${on ? 'text-navy' : 'text-muted'}`}
            >
              <Icon className={`size-5 ${on ? 'text-tomato' : ''}`} strokeWidth={2.5} />
              {label}
            </button>
          )
        })}
      </div>
    </>
  )
}

const NAV: { icon: typeof Home; label: string; tab?: 'home' | 'classes' | 'reports' }[] = [
  { icon: Home, label: 'Home', tab: 'home' },
  { icon: BookOpen, label: 'Classes', tab: 'classes' },
  { icon: BarChart3, label: 'Reports', tab: 'reports' },
  { icon: MessageCircle, label: 'Messages' },
  { icon: Settings, label: 'Settings' },
]
