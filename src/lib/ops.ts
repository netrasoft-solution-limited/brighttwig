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
