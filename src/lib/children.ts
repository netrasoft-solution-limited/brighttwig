import { api } from './api'
import type { ChildSummary } from './auth'

export function getChildren(): Promise<ChildSummary[]> {
  return api<ChildSummary[]>('/children')
}

export function addChild(input: { name: string; class: number }): Promise<ChildSummary> {
  return api<ChildSummary>('/children', { method: 'POST', body: JSON.stringify(input) })
}
