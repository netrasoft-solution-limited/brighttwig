import { api } from './api'

export type Message = { id: string; text: string; fromMe: boolean; createdAt: string }

export type Thread = {
  linked: boolean
  childName: string
  otherPartyName: string | null
  messages: Message[]
}

export function getThread(childId: string): Promise<Thread> {
  return api<Thread>(`/children/${childId}/messages`)
}

export function sendMessage(childId: string, text: string): Promise<Message> {
  return api<Message>(`/children/${childId}/messages`, { method: 'POST', body: JSON.stringify({ text }) })
}

export function getUnreadCount(): Promise<number> {
  return api<{ count: number }>('/messages/unread-count').then((r) => r.count)
}
