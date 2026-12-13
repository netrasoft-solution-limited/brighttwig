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
