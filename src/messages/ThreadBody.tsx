import React, { useEffect, useRef, useState } from 'react'
import { Loader2, Send } from 'lucide-react'

import { getThread, sendMessage, type Thread } from '../lib/messages'
import { ApiError } from '../lib/api'

/** The chat itself: history + composer. Shared by the parent and teacher screens, which each wrap it in their own layout. */
export function ThreadBody({ childId, childName, onRead }: { childId: string; childName: string; onRead?: () => void }) {
  const [thread, setThread] = useState<Thread | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const load = () => {
    setError(null)
    getThread(childId)
      .then((t) => {
        setThread(t)
        onRead?.()
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load messages.'))
  }

  useEffect(load, [childId])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [thread?.messages.length])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const text = String(new FormData(form).get('text') ?? '').trim()
    if (!text) return
    setSending(true)
    setError(null)
    try {
      await sendMessage(childId, text)
      form.reset()
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t send that. Try again.')
    } finally {
      setSending(false)
    }
  }

  if (!thread && !error) {
    return (
      <div className="flex items-center gap-2 text-[14px] font-bold text-muted">
        <Loader2 className="size-4 animate-spin" /> Loading…
      </div>
    )
  }

  if (error && !thread) {
    return (
      <div role="alert" className="rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
        {error}
      </div>
    )
  }

  if (thread && !thread.linked) {
    return (
      <div className="rounded-[26px] bg-white p-6 text-center">
        <p className="text-[14px] font-semibold text-muted">
          {childName} isn’t linked to a classroom yet, so there’s no teacher to message. Join one from the Classes screen.
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-[26px] bg-white p-5">
        {thread!.messages.length === 0 ? (
          <p className="text-[14px] font-semibold text-muted">
            No messages yet. Say hello to {thread!.otherPartyName} about {childName}.
          </p>
        ) : (
          thread!.messages.map((m) => (
            <div key={m.id} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[14px] font-semibold ${
                  m.fromMe ? 'bg-navy text-white' : 'bg-cream text-navy'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div role="alert" className="mt-3 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input
          name="text"
          placeholder={`Message ${thread!.otherPartyName}…`}
          required
          className="min-w-0 flex-1 rounded-full border-2 border-transparent bg-white px-4 py-3 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
        />
        <button
          type="submit"
          disabled={sending}
          aria-label="Send"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-sun text-navy transition-transform duration-150 hover:-translate-y-px active:scale-[0.98] disabled:opacity-60"
        >
          {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </button>
      </form>
    </div>
  )
}
