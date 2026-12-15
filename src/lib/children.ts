import { api } from './api'
import type { ChildSummary } from './auth'

export function getChildren(): Promise<ChildSummary[]> {
  return api<ChildSummary[]>('/children')
}

export function addChild(input: { name: string; class: number }): Promise<ChildSummary> {
  return api<ChildSummary>('/children', { method: 'POST', body: JSON.stringify(input) })
}

/** Links a parent to a child their school already enrolled, by the family code the school handed out. */
export function claimChild(code: string): Promise<ChildSummary> {
  return api<ChildSummary>('/children/claim', { method: 'POST', body: JSON.stringify({ code }) })
}

/** A parent sets or changes the PIN their child uses to open "kid mode" themselves. */
export function setChildPin(childId: string, pin: string): Promise<{ ok: true }> {
  return api<{ ok: true }>(`/children/${childId}/pin`, { method: 'POST', body: JSON.stringify({ pin }) })
}

/** The child enters this themselves on the family's own signed-in device. Throws if the PIN doesn't match. */
export function verifyChildPin(childId: string, pin: string): Promise<{ ok: true }> {
  return api<{ ok: true }>(`/children/${childId}/pin/verify`, { method: 'POST', body: JSON.stringify({ pin }) })
}
