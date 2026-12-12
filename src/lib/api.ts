// Empty by default: requests go to a relative /api/v1 path, proxied by the dev
// server (see vite.config.ts) or the host (see DEPLOY.md), so the browser only
// ever talks to one address and the session cookie's SameSite=Lax is honoured.
// Set VITE_API_URL only if the API isn't reachable through such a proxy.
const API_URL = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {}

/** Calls the BrightTwig API, sending/receiving the httpOnly session cookie. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (res.status === 204) return undefined as T
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(body?.message ?? `Request failed (${res.status})`)
  }
  return body as T
}
