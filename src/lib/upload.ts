import { ApiError } from './api'

const API_URL = import.meta.env.VITE_API_URL ?? ''

/** Multipart upload: a different Content-Type than the rest of the API, so it bypasses the JSON `api()` helper. */
async function upload(path: string, file: File): Promise<{ url: string }> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${API_URL}/api/v1${path}`, { method: 'POST', credentials: 'include', body: form })
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(body?.message ?? `Upload failed (${res.status})`)
  return body as { url: string }
}

export function uploadChildAvatar(childId: string, file: File): Promise<{ url: string }> {
  return upload(`/children/${childId}/avatar`, file)
}

export function uploadClassroomCover(file: File): Promise<{ url: string }> {
  return upload('/classroom/cover', file)
}
