import PDFDocument from 'pdfkit'
import type { Response } from 'express'
import type { CensusData } from './compliance.service'

/** Streams a printable school census — enrollment, staff and attendance — generated fresh each
 * time, not stored anywhere. A school hands this to whichever state/federal census it files
 * with (DNEMIS/SEMIS); BrightTwig has no API to file it on their behalf. */
export function streamCensusPdf(res: Response, data: CensusData) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 })
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="school-census.pdf"`)
  doc.pipe(res)

  doc.fontSize(20).text('School Census Report', { align: 'center' })
  doc.moveDown(0.5)
  doc.fontSize(14).text(data.schoolName, { align: 'center' })
  doc.fontSize(10).fillColor('#666').text(`Generated ${new Date(data.generatedAt).toLocaleString()}`, { align: 'center' })
  doc.fillColor('#000')
  doc.moveDown(1.5)

  doc.fontSize(14).text('Classrooms & attendance', { underline: true })
  doc.moveDown(0.5)
  for (const c of data.classrooms) {
    const totalMarked = c.present + c.absent + c.late
    const rate = totalMarked ? Math.round((c.present / totalMarked) * 100) : null
    doc
      .fontSize(11)
      .text(
        `${c.name} (Class ${c.classLevel}) — teacher: ${c.teacherName ?? 'unassigned'} — enrolled: ${c.enrolledCount} — attendance: present ${c.present}, absent ${c.absent}, late ${c.late}${rate !== null ? ` (${rate}% present)` : ''}`,
      )
  }
  doc.moveDown(1)

  doc.fontSize(14).text('Enrollment', { underline: true })
  doc.moveDown(0.5)
  for (const child of data.children) {
    doc.fontSize(10).text(`${child.name} — Class ${child.classLevel} — ${child.classroomName} — enrolled ${new Date(child.enrolledAt).toLocaleDateString()}`)
  }
  doc.moveDown(1)

  doc.fontSize(14).text('Staff', { underline: true })
  doc.moveDown(0.5)
  for (const s of data.staff) {
    doc
      .fontSize(10)
      .text(
        `${s.name}${s.title ? ` — ${s.title}` : ''} — ${s.email}${s.phone ? ` — ${s.phone}` : ''}${s.staffSince ? ` — staff since ${new Date(s.staffSince).toLocaleDateString()}` : ''}`,
      )
  }

  doc.end()
}
