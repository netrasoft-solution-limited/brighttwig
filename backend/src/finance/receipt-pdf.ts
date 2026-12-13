import PDFDocument from 'pdfkit'
import type { Response } from 'express'

export type ReceiptData = {
  schoolName: string
  title: string
  reference: string
  paidAt: string
  items: { description: string; quantity: number; unitAmountKobo: number }[]
  totalKobo: number
}

// pdfkit's base font can't render the ₦ glyph (not in WinAnsiEncoding) — it silently
// draws a broken character instead, so spell the currency out rather than risk that.
const naira = (kobo: number) => `NGN ${(kobo / 100).toLocaleString()}`

/** Streams a simple receipt PDF straight to the response — generated fresh each time, not stored anywhere. */
export function streamReceiptPdf(res: Response, data: ReceiptData) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 })
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="receipt-${data.reference}.pdf"`)
  doc.pipe(res)

  doc.fontSize(20).text('BrightTwig Receipt', { align: 'center' })
  doc.moveDown(0.5)
  doc.fontSize(14).text(data.schoolName, { align: 'center' })
  doc.fontSize(11).fillColor('#666').text(data.title, { align: 'center' })
  doc.fillColor('#000')
  doc.moveDown(1.5)

  doc.fontSize(11).text(`Reference: ${data.reference}`)
  doc.text(`Paid: ${new Date(data.paidAt).toLocaleString()}`)
  doc.moveDown(1)

  doc.fontSize(14).text('Items', { underline: true })
  doc.moveDown(0.5)
  for (const item of data.items) {
    const lineTotal = item.quantity * item.unitAmountKobo
    doc.fontSize(11).text(`${item.description} — ${item.quantity} × ${naira(item.unitAmountKobo)} = ${naira(lineTotal)}`)
  }
  doc.moveDown(1)

  doc.fontSize(13).text(`Total paid: ${naira(data.totalKobo)}`, { align: 'right' })

  doc.end()
}
