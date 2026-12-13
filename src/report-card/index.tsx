import React, { useEffect, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'

import { getReportCard, reportCardPdfUrl, type ReportCard as ReportCardData } from '../lib/grading'
import { ApiError } from '../lib/api'

type Props = {
  childId: string
  onBack?: () => void
}

export default function ReportCard({ childId, onBack }: Props) {
  const [report, setReport] = useState<ReportCardData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setReport(null)
    setError(null)
    getReportCard(childId)
      .then(setReport)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Couldn’t load the report card.'))
  }, [childId])

  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <main className="mx-auto max-w-[720px] px-5 py-10 sm:px-10">
        <button onClick={onBack} className="text-[13px] font-bold text-muted hover:text-navy">
          ← Back
        </button>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight">Report card</h1>
          <a
            href={reportCardPdfUrl(childId)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3.5 py-2 text-[12px] font-extrabold text-white transition-colors duration-150 hover:opacity-90"
          >
            <Download className="size-3.5" /> Download PDF
          </a>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl bg-tomato/10 px-4 py-3 text-[13px] font-bold text-tomato">
            {error}
          </div>
        )}

        {!report && !error && (
          <div className="mt-10 flex items-center gap-2 text-[14px] font-bold text-muted">
            <Loader2 className="size-4 animate-spin" /> Loading…
          </div>
        )}

        {report && (
          <>
            <section className="mt-5 rounded-[26px] bg-white p-6">
              <p className="text-[13px] font-bold text-muted">{report.classroomName ?? 'Not linked to a classroom'}</p>
              {report.overallPercent !== null && (
                <>
                  <p className="mt-2 text-[13px] font-bold text-muted">Overall average</p>
                  <p className="mt-1 font-display text-3xl font-bold">{report.overallPercent}%</p>
                </>
              )}
            </section>

            {report.subjects.length > 0 && (
              <section className="mt-5 rounded-[26px] bg-white p-6">
                <h2 className="font-display text-xl font-bold">By subject</h2>
                <ul className="mt-4 space-y-3">
                  {report.subjects.map((s) => (
                    <li key={s.subject} className="flex items-center justify-between gap-3 rounded-2xl bg-cream p-3.5">
                      <div>
                        <p className="text-[14px] font-extrabold">{s.subject}</p>
                        <p className="text-[12px] font-bold text-muted">
                          {s.assessmentCount} assessment{s.assessmentCount === 1 ? '' : 's'}
                        </p>
                      </div>
                      <p className="font-display text-xl font-bold">{s.averagePercent}%</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-5 rounded-[26px] bg-white p-6">
              <h2 className="font-display text-xl font-bold">Assessments</h2>
              {report.assessments.length === 0 ? (
                <p className="mt-4 text-[14px] font-semibold text-muted">No assessments recorded yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {report.assessments.map((a) => (
                    <li key={a.id} className="rounded-2xl bg-cream p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[14px] font-extrabold">{a.title}</p>
                          <p className="text-[12px] font-bold text-muted">
                            {a.subject} · {new Date(a.date).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="font-display text-lg font-bold">
                          {a.score} / {a.maxScore}
                        </p>
                      </div>
                      {a.comment && <p className="mt-2 text-[13px] font-semibold text-muted">{a.comment}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
