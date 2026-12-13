import { api } from './api'

export type InvoiceLineItem = { id: string; description: string; quantity: number; unitAmountKobo: number }

export type Invoice = {
  id: string
  title: string
  status: 'UNPAID' | 'PAID' | 'VOID'
  createdAt: string
  paidAt: string | null
  totalKobo: number
  items: InvoiceLineItem[]
}

export function getInvoices(): Promise<Invoice[]> {
  return api<Invoice[]>('/schools/invoices')
}

export function checkoutInvoice(invoiceId: string): Promise<{ authorizationUrl: string; reference: string }> {
  return api(`/schools/invoices/${invoiceId}/checkout`, { method: 'POST' })
}

export function invoiceReceiptUrl(invoiceId: string): string {
  return `/api/v1/schools/invoices/${invoiceId}/receipt`
}

export function subscriptionReceiptUrl(reference: string): string {
  return `/api/v1/schools/billing/receipt/${reference}`
}
