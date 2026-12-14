import { api } from './api'

export type ParentPayment = {
  id: string
  reference: string
  amountKobo: number
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED'
  paidAt: string | null
  refundedAmountKobo: number | null
}

export type ParentBillingStatus = {
  subscriptionActive: boolean
  subscriptionPeriodEnd: string | null
  trialEndsAt: string | null
  plan: { priceKobo: number; billingPeriod: 'MONTHLY' | 'TERMLY' | 'ANNUAL' }
  payments: ParentPayment[]
}

export function getParentBillingStatus(): Promise<ParentBillingStatus> {
  return api<ParentBillingStatus>('/parent/billing/status')
}

export function startParentCheckout(): Promise<{ authorizationUrl: string; reference: string }> {
  return api('/parent/billing/checkout', { method: 'POST' })
}

export function verifyParentPayment(reference: string): Promise<{ reference: string; status: string }> {
  return api('/parent/billing/verify', { method: 'POST', body: JSON.stringify({ reference }) })
}

export function parentReceiptUrl(reference: string): string {
  return `/api/v1/parent/billing/receipt/${reference}`
}
