import { api } from './api'

export type OpsSchool = {
  id: string
  name: string
  contactEmail: string
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED'
  pricingModel: 'FLAT_SEAT_LIMIT' | 'PER_CHILD'
  seatLimit: number | null
  flatPriceKobo: number | null
  pricePerChildKobo: number | null
  billingPeriod: 'MONTHLY' | 'TERMLY' | 'ANNUAL'
  currentPeriodEnd: string | null
  manualOverride: boolean
  classroomCount: number
  childCount: number
}

export type BillingPatch = {
  status?: OpsSchool['status']
  pricingModel?: OpsSchool['pricingModel']
  seatLimit?: number | null
  flatPriceKobo?: number | null
  pricePerChildKobo?: number | null
  billingPeriod?: OpsSchool['billingPeriod']
  manualOverride?: boolean
}

export function listOpsSchools(key: string): Promise<OpsSchool[]> {
  return api<OpsSchool[]>('/ops/schools', { headers: { 'x-ops-key': key } })
}

export function updateOpsSchoolBilling(key: string, schoolId: string, patch: BillingPatch): Promise<OpsSchool> {
  return api<OpsSchool>(`/ops/schools/${schoolId}/billing`, {
    method: 'PATCH',
    headers: { 'x-ops-key': key },
    body: JSON.stringify(patch),
  })
}

export type OpsInvoice = {
  id: string
  title: string
  status: 'UNPAID' | 'PAID' | 'VOID'
  createdAt: string
  paidAt: string | null
  totalKobo: number
  items: { id: string; description: string; quantity: number; unitAmountKobo: number }[]
}

export type OpsPayment = {
  id: string
  invoiceId: string | null
  reference: string
  amountKobo: number
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED'
  paidAt: string | null
  refundedAmountKobo: number | null
  refundedAt: string | null
}

export function listOpsInvoices(key: string, schoolId: string): Promise<OpsInvoice[]> {
  return api<OpsInvoice[]>(`/ops/schools/${schoolId}/invoices`, { headers: { 'x-ops-key': key } })
}

export function createOpsInvoice(
  key: string,
  schoolId: string,
  title: string,
  items: { description: string; quantity: number; unitAmountKobo: number }[],
): Promise<OpsInvoice> {
  return api<OpsInvoice>(`/ops/schools/${schoolId}/invoices`, {
    method: 'POST',
    headers: { 'x-ops-key': key },
    body: JSON.stringify({ title, items }),
  })
}

export function voidOpsInvoice(key: string, schoolId: string, invoiceId: string): Promise<OpsInvoice> {
  return api<OpsInvoice>(`/ops/schools/${schoolId}/invoices/${invoiceId}/void`, {
    method: 'POST',
    headers: { 'x-ops-key': key },
  })
}

export function listOpsPayments(key: string, schoolId: string): Promise<OpsPayment[]> {
  return api<OpsPayment[]>(`/ops/schools/${schoolId}/payments`, { headers: { 'x-ops-key': key } })
}

export function refundOpsPayment(key: string, paymentId: string, amountKobo?: number, reason?: string): Promise<OpsPayment> {
  return api<OpsPayment>(`/ops/payments/${paymentId}/refund`, {
    method: 'POST',
    headers: { 'x-ops-key': key },
    body: JSON.stringify({ amountKobo, reason }),
  })
}
