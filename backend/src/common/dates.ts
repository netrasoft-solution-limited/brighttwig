/** Midnight UTC, `daysAgo` days back. Stored timestamps are UTC instants, so "today" must be computed in UTC too — not the server's local timezone, which can land on the wrong calendar day. */
export function utcMidnight(daysAgo = 0): Date {
  const now = new Date()
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  d.setUTCDate(d.getUTCDate() - daysAgo)
  return d
}

export const dayKey = (d: Date) => d.toISOString().slice(0, 10)
