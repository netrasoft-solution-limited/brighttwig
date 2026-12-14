import React, { useEffect, useState } from 'react'
import { BookOpen, Loader2, Plus } from 'lucide-react'

import { addBook, getBooks, issueLoan, returnLoan, type Book } from '../lib/library'
import { getRoster, type RosterChild } from '../lib/classroom'
import { ApiError } from '../lib/api'

type Props = {
  onBack?: () => void
}

export default function TeacherLibrary({ onBack }: Props) {
  const [books, setBooks] = useState<Book[] | null>(null)
  const [roster, setRoster] = useState<RosterChild[]>([])
  const [error, setError] = useState<string | null>(null)
  const [newOpen, setNewOpen] = useState(false)

  const load = () => {
    getBooks()
      .then(setBooks)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load the library.'))
  }

  useEffect(() => {
    load()
    getRoster()
      .then((r) => setRoster(r.roster))
      .catch(() => undefined)
  }, [])

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <main className="mx-auto max-w-[720px] px-5 py-10 sm:px-10">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back to classroom
        </button>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight">Library</h1>
          <button
            onClick={() => setNewOpen((v) => !v)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90"
          >
            <Plus className="size-3.5" strokeWidth={3} /> New book
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {newOpen && (
          <NewBookForm
            onCreated={(updated) => {
              setNewOpen(false)
              setBooks(updated)
            }}
          />
        )}

        <section className="mt-5 rounded-[26px] bg-white p-6">
          {!books ? (
            <p className="text-[14px] font-semibold text-muted">Loading…</p>
          ) : books.length === 0 ? (
            <p className="text-[14px] font-semibold text-muted">No books yet. Add one to start lending.</p>
          ) : (
            <div className="space-y-3">
              {books.map((b) => (
                <BookCard key={b.id} book={b} roster={roster} onChange={setBooks} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function NewBookForm({ onCreated }: { onCreated: (books: Book[]) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const author = String(form.get('author') ?? '').trim()
    const copies = Number(form.get('copies'))
    if (!title) return
    setBusy(true)
    setError(null)
    try {
      const updated = await addBook(title, author || undefined, copies)
      onCreated(updated)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t add that book.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-[2fr_2fr_1fr]">
        <input
          name="title"
          placeholder="The Reluctant Robot"
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
        />
        <input
          name="author"
          placeholder="Author (optional)"
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none placeholder:text-faded focus:border-navy"
        />
        <input
          name="copies"
          type="number"
          min={1}
          max={100}
          defaultValue={1}
          required
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-2.5 text-[14px] font-semibold text-navy outline-none focus:border-navy"
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="mt-3 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-4 py-2.5 text-[13px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
      >
        {busy && <Loader2 className="size-3.5 animate-spin" />} Add book
      </button>
      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}
    </form>
  )
}

function BookCard({ book, roster, onChange }: { book: Book; roster: RosterChild[]; onChange: (books: Book[]) => void }) {
  const [childId, setChildId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const lend = async () => {
    if (!childId) return
    setBusy(true)
    setError(null)
    try {
      onChange(await issueLoan(book.id, childId))
      setChildId('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t lend that book.')
    } finally {
      setBusy(false)
    }
  }

  const giveBack = async (loanId: string) => {
    setBusy(true)
    setError(null)
    try {
      onChange(await returnLoan(loanId))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t mark that returned.')
    } finally {
      setBusy(false)
    }
  }

  const availableChildren = roster.filter((c) => !book.loans.some((l) => l.childId === c.id))

  return (
    <div className="rounded-2xl bg-cream p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white">
          <BookOpen className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-extrabold">{book.title}</p>
          <p className="text-[12px] font-bold text-muted">
            {book.author ? `${book.author} · ` : ''}
            {book.available} of {book.copies} available
          </p>
        </div>
      </div>

      {error && <p className="mt-2 text-[12px] font-bold text-tomato">{error}</p>}

      {book.loans.length > 0 && (
        <div className="mt-3 space-y-2">
          {book.loans.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-2.5">
              <p className="min-w-0 flex-1 text-[13px] font-bold">
                {l.childName} · due {new Date(l.dueAt).toLocaleDateString()}
              </p>
              <button
                onClick={() => giveBack(l.id)}
                disabled={busy}
                className="whitespace-nowrap rounded-full bg-navy px-3 py-1.5 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
              >
                Returned
              </button>
            </div>
          ))}
        </div>
      )}

      {book.available > 0 && availableChildren.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={childId}
            onChange={(e) => setChildId(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border-2 border-transparent bg-white px-3 py-1.5 text-[13px] font-bold text-navy outline-none focus:border-navy"
          >
            <option value="">Lend to…</option>
            {availableChildren.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            onClick={lend}
            disabled={busy || !childId}
            className="whitespace-nowrap rounded-full bg-tomato px-3 py-1.5 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90 disabled:opacity-60"
          >
            Lend
          </button>
        </div>
      )}
    </div>
  )
}
