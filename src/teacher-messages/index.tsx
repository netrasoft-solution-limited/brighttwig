import React from 'react'

import { ThreadBody } from '../messages/ThreadBody'

type Props = {
  childId: string
  childName: string
  onBack?: () => void
}

export default function TeacherMessages({ childId, childName, onBack }: Props) {
  return (
    <div className="flex min-h-full flex-col bg-cream px-5 py-10 font-sans text-navy antialiased sm:px-10">
      <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col">
        <button onClick={onBack} className="shrink-0 text-[13px] font-bold text-muted hover:text-navy">
          ← Back to classroom
        </button>
        <h1 className="mt-2 shrink-0 font-display text-3xl font-bold tracking-tight">{childName}'s parent</h1>
        <div className="mt-6 min-h-0 flex-1">
          <ThreadBody childId={childId} childName={childName} />
        </div>
      </div>
    </div>
  )
}
