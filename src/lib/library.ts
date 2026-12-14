import { api } from './api'

export type BookLoanSummary = { id: string; childId: string; childName: string; borrowedAt: string; dueAt: string }
export type Book = { id: string; title: string; author: string | null; copies: number; available: number; loans: BookLoanSummary[] }
export type ChildLoan = { id: string; title: string; author: string | null; borrowedAt: string; dueAt: string; returnedAt: string | null }

export function getBooks(): Promise<Book[]> {
  return api<Book[]>('/classroom/library/books')
}

export function addBook(title: string, author: string | undefined, copies: number): Promise<Book[]> {
  return api<Book[]>('/classroom/library/books', {
    method: 'POST',
    body: JSON.stringify({ title, author, copies }),
  })
}

export function issueLoan(bookId: string, childId: string): Promise<Book[]> {
  return api<Book[]>('/classroom/library/loans', {
    method: 'POST',
    body: JSON.stringify({ bookId, childId }),
  })
}

export function returnLoan(loanId: string): Promise<Book[]> {
  return api<Book[]>(`/classroom/library/loans/${loanId}/return`, { method: 'POST' })
}

export function getChildLibrary(childId: string): Promise<ChildLoan[]> {
  return api<ChildLoan[]>(`/children/${childId}/library`)
}
