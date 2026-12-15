import React, { useEffect, useRef, useState } from 'react'
import { Loader2, X } from 'lucide-react'

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new (domain: string, options: Record<string, unknown>) => { dispose: () => void }
  }
}

const SCRIPT_SRC = 'https://meet.jit.si/external_api.js'

function loadJitsiScript(): Promise<void> {
  if (window.JitsiMeetExternalAPI) return Promise.resolve()
  const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`)
  if (existing) {
    return new Promise((resolve) => existing.addEventListener('load', () => resolve()))
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Couldn’t load the video call. Check your connection and try again.'))
    document.body.appendChild(script)
  })
}

type Props = {
  roomName: string
  displayName: string
  onLeave: () => void
}

/** A full-screen embedded Jitsi Meet call for one live class. */
export default function LiveClassRoom({ roomName, displayName, onLeave }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let api: { dispose: () => void } | null = null
    let cancelled = false

    loadJitsiScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.JitsiMeetExternalAPI) return
        api = new window.JitsiMeetExternalAPI('meet.jit.si', {
          roomName,
          parentNode: containerRef.current,
          userInfo: { displayName },
          configOverwrite: { prejoinPageEnabled: false, disableDeepLinking: true },
          interfaceConfigOverwrite: { SHOW_JITSI_WATERMARK: false, MOBILE_APP_PROMO: false },
        })
        setLoading(false)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Couldn’t start the video call.'))

    return () => {
      cancelled = true
      api?.dispose()
    }
  }, [roomName, displayName])

  return (
    <div className="fixed inset-0 z-50 bg-navy">
      <button
        onClick={onLeave}
        className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[13px] font-extrabold text-white backdrop-blur hover:bg-white/20"
      >
        <X className="size-4" /> Leave class
      </button>

      {loading && !error && (
        <div className="grid h-full place-items-center text-white">
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <Loader2 className="size-5 animate-spin" /> Joining the live class…
          </div>
        </div>
      )}

      {error && (
        <div className="grid h-full place-items-center px-6 text-center text-white">
          <div>
            <p className="text-[15px] font-bold">{error}</p>
            <button onClick={onLeave} className="mt-4 rounded-full bg-white/10 px-4 py-2 text-[13px] font-extrabold">
              Go back
            </button>
          </div>
        </div>
      )}

      <div ref={containerRef} className="h-full w-full" />
    </div>
  )
}
