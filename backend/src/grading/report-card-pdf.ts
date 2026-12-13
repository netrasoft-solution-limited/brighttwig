import PDFDocument from 'pdfkit'
import type { Response } from 'express'

export type ReportCardData = Awaited<ReturnType<import('./grading.service').GradingService['reportCardFor']>>

/** Streams a simple, readable PDF report card straight to the response — generated fresh each time, not stored anywhere. */
export function streamReportCardPdf(res: Response, data: ReportCardData) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 })
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="${data.childName.replace(/[^a-z0-9]/gi, '_')}-report-card.pdf"`)
  doc.pipe(res)

  doc.fontSize(20).text('BrightTwig Report Card', { align: 'center' })
  doc.moveDown(0.5)
  doc.fontSize(14).text(data.childName, { align: 'center' })
  if (data.classroomName) doc.fontSize(11).fillColor('#666').text(data.classroomName, { align: 'center' })
  doc.fillColor('#000')
  doc.moveDown(1.5)

  if (data.overallPercent !== null) {
    doc.fontSize(13).text(`Overall average: ${data.overallPercent}%`)
    doc.moveDown(1)
  }

  if (data.subjects.length > 0) {
    doc.fontSize(14).text('By subject', { underline: true })
    doc.moveDown(0.5)
    for (const s of data.subjects) {
      doc.fontSize(11).text(`${s.subject} — ${s.averagePercent}% average (${s.assessmentCount} assessment${s.assessmentCount === 1 ? '' : 's'})`)
    }
    doc.moveDown(1.5)
  }

  doc.fontSize(14).text('Assessments', { underline: true })
  doc.moveDown(0.5)
  if (data.assessments.length === 0) {
    doc.fontSize(11).fillColor('#666').text('No assessments recorded yet.')
    doc.fillColor('#000')
  } else {
    for (const a of data.assessments) {
      const when = new Date(a.date).toLocaleDateString()
      doc.fontSize(11).text(`${a.title} (${a.subject}) — ${when}`, { continued: false })
      doc.fontSize(11).text(`Score: ${a.score} / ${a.maxScore}`, { indent: 10 })
      if (a.comment) doc.fontSize(10).fillColor('#444').text(a.comment, { indent: 10 }).fillColor('#000')
      doc.moveDown(0.6)
    }
  }

  doc.end()
}
