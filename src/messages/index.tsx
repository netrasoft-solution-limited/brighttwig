import React, { useState } from 'react'

import { Sidebar } from '../gbvo3Zdnjw8ooqcraDBbhb.screen/components/Sidebar'
import { ThreadBody } from './ThreadBody'
import type { ChildSummary } from '../lib/auth'

type Tab = 'home' | 'classes' | 'reports' | 'messages' | 'settings'

type Props = {
  childId: string
  childName: string
  kids: ChildSummary[]
  onNavigate?: (tab: Tab) => void
  onSelectChild?: (id: string) => void
  onAddChild?: () => void
  onAvatarUploaded?: (childId: string, url: string) => void
  onLogout?: () => void
}

export default function Messages({ childId, childName, kids, onNavigate, onSelectChild, onAddChild, onAvatarUploaded, onLogout }: Props) {
  const [readTick, setReadTick] = useState(0)

  return (
    <div className="flex min-h-full bg-cream font-sans text-navy antialiased lg:h-screen">
      <Sidebar
        kids={kids}
        selectedChildId={childId}
        onSelectChild={onSelectChild}
        onAddChild={onAddChild}
        onAvatarUploaded={onAvatarUploaded}
        active="messages"
        onNavigate={onNavigate}
        onLogout={onLogout}
        refreshUnreadKey={readTick}
      />

      <main className="flex min-w-0 flex-1 flex-col px-5 pb-28 pt-6 sm:px-8 lg:overflow-hidden lg:px-10 lg:pb-8 lg:pt-8">
        <header className="shrink-0">
          <button onClick={() => onNavigate?.('home')} className="text-[13px] font-bold text-muted hover:text-navy">
            ← Back to dashboard
          </button>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Messages</h1>
        </header>

        <div className="mt-6 min-h-0 flex-1">
          <ThreadBody childId={childId} childName={childName} onRead={() => setReadTick((t) => t + 1)} />
        </div>
      </main>
    </div>
  )
}
