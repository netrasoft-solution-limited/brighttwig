import React, { useEffect, useRef, useState } from 'react'
import { BarChart3, BookOpen, Camera, Home, Loader2, LogOut, MessageCircle, Plus, Settings } from 'lucide-react'
import { Logo } from '../../shared/brighttwig/ui'
import { uploadChildAvatar } from '../../lib/upload'
import { getUnreadCount } from '../../lib/messages'
import type { ChildSummary } from '../../lib/auth'
import { CLASS_INFO } from '../index'

type Tab = 'home' | 'classes' | 'reports' | 'messages' | 'settings'

export function Sidebar({
  kids,
  selectedChildId,
  onSelectChild,
  onAddChild,
  onAvatarUploaded,
  active = 'home',
  onNavigate,
  onLogout,
  refreshUnreadKey,
}: {
  kids: ChildSummary[]
  selectedChildId?: string
  onSelectChild?: (id: string) => void
  onAddChild?: () => void
  onAvatarUploaded?: (childId: string, url: string) => void
  active?: Tab
  onNavigate?: (tab: Tab) => void
  onLogout?: () => void
  /** Bump this after a thread is marked read so the badge clears without waiting for a tab change. */
  refreshUnreadKey?: number
}) {
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [unread, setUnread] = useState(0)
  const fileInput = useRef<HTMLInputElement>(null)
  const uploadTargetId = useRef<string | null>(null)

  useEffect(() => {
    getUnreadCount().then(setUnread).catch(() => undefined)
  }, [active, refreshUnreadKey])

  const pickPhoto = (childId: string) => {
    uploadTargetId.current = childId
    fileInput.current?.click()
  }

  const onFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    const childId = uploadTargetId.current
    e.target.value = ''
    if (!file || !childId) return
    setUploadingId(childId)
    try {
      const { url } = await uploadChildAvatar(childId, file)
      onAvatarUploaded?.(childId, url)
    } catch {
      // The avatar is a nice-to-have; a failed upload just leaves the old photo in place.
    } finally {
      setUploadingId(null)
    }
  }

  const childRow = (child: ChildSummary, selected: boolean) => {
    const cls = CLASS_INFO[child.class - 1] ?? CLASS_INFO[2]
    return (
      <div
        key={child.id}
        className={`flex items-center gap-3 rounded-2xl p-2 transition-colors duration-150 ${selected ? 'bg-white' : 'hover:bg-white/60'}`}
      >
        <button
          type="button"
          onClick={() => (selected ? pickPhoto(child.id) : onSelectChild?.(child.id))}
          disabled={uploadingId === child.id}
          aria-label={selected ? 'Change photo' : `Switch to ${child.name}`}
          className="group relative size-10 shrink-0 overflow-hidden rounded-2xl"
        >
          {child.avatarUrl ? (
            <img src={child.avatarUrl} alt="" className="size-full object-cover" />
          ) : (
            <span className={`grid size-full place-items-center font-display text-lg font-bold ${cls.bg} ${cls.text}`}>{cls.n}</span>
          )}
          {selected && (
            <span className="absolute inset-0 grid place-items-center bg-navy/0 opacity-0 transition-opacity duration-150 group-hover:bg-navy/50 group-hover:opacity-100">
              {uploadingId === child.id ? <Loader2 className="size-4 animate-spin text-white" /> : <Camera className="size-4 text-white" />}
            </span>
          )}
        </button>
        <button type="button" onClick={() => onSelectChild?.(child.id)} className="min-w-0 flex-1 text-left">
          <p className="truncate text-[14px] font-extrabold">{child.name}</p>
          <p className="truncate text-[12px] font-bold text-muted">{cls.name}</p>
        </button>
      </div>
    )
  }

  const switcher = (
    <div className="rounded-[20px] bg-cream p-2">
      <p className="px-2 pb-1 pt-1 text-[11px] font-extrabold text-muted">{kids.length > 1 ? 'Learners' : 'Learner'}</p>
      <div className="space-y-1">{kids.map((c) => childRow(c, c.id === selectedChildId))}</div>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChosen} className="hidden" />
      {kids.length < 3 && (
        <button
          onClick={onAddChild}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2 text-[12px] font-extrabold transition-colors duration-150 hover:bg-sun-soft"
        >
          <Plus className="size-3.5" strokeWidth={3} /> Add a child
        </button>
      )}
    </div>
  )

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
                {label === 'Messages' && unread > 0 && (
                  <span className="ml-auto rounded-full bg-tomato px-1.5 text-[11px] text-white">{unread}</span>
                )}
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
          {switcher}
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

const NAV: { icon: typeof Home; label: string; tab?: Tab }[] = [
  { icon: Home, label: 'Home', tab: 'home' },
  { icon: BookOpen, label: 'Classes', tab: 'classes' },
  { icon: BarChart3, label: 'Reports', tab: 'reports' },
  { icon: MessageCircle, label: 'Messages', tab: 'messages' },
  { icon: Settings, label: 'Settings', tab: 'settings' },
]
