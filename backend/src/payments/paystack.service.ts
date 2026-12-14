import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { Env } from '../config/env'
import { hmacSha512Hex, randomToken } from '../common/crypto'
import { PrismaService } from '../prisma/prisma.service'

const PERIOD_MS: Record<string, number> = {
  MONTHLY: 30 * 24 * 60 * 60_000,
  TERMLY: 90 * 24 * 60 * 60_000,
  ANNUAL: 365 * 24 * 60 * 60_000,
}

/**
 * Billing through Paystack (https://paystack.com). In `simulated` mode nothing
 * reaches Paystack; a payment is created PENDING and `verify` marks it paid
 * straight away, so local development doesn't need a Paystack account.
 */
@Injectable()
export class PaystackService {
  private readonly logger = new Logger(PaystackService.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  private async amountOwedKobo(schoolId: string): Promise<number> {
    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    if (school.pricingModel === 'FLAT_SEAT_LIMIT') {
      if (!school.flatPriceKobo) throw new ConflictException('This school has no flat price configured yet.')
      return school.flatPriceKobo
    }
    if (!school.pricePerChildKobo) throw new ConflictException('This school has no per-child price configured yet.')
    const childCount = await this.prisma.child.count({ where: { schoolId } })
    return school.pricePerChildKobo * Math.max(childCount, 1)
  }

  async initialize(schoolId: string, contactEmail: string): Promise<{ authorizationUrl: string; reference: string }> {
    const amountKobo = await this.amountOwedKobo(schoolId)
    return this.createCheckout({ schoolId }, contactEmail, amountKobo, 'school-dashboard')
  }

  /** Same checkout flow, for a specific invoice rather than the recurring subscription. */
  async initializeForInvoice(schoolId: string, invoiceId: string, contactEmail: string, amountKobo: number) {
    return this.createCheckout({ schoolId }, contactEmail, amountKobo, 'school-dashboard', invoiceId)
  }

  /** The global consumer plan row — created with defaults the first time anyone asks, so the
   * ops console always has something to edit rather than a missing-row error. */
  async getOrCreateParentPlan() {
    return this.prisma.parentPlan.upsert({ where: { id: 'global' }, create: { id: 'global' }, update: {} })
  }

  async setParentPlan(patch: { priceKobo?: number; billingPeriod?: 'MONTHLY' | 'TERMLY' | 'ANNUAL'; trialDays?: number | null }) {
    await this.getOrCreateParentPlan()
    return this.prisma.parentPlan.update({ where: { id: 'global' }, data: patch })
  }

  async initializeForParent(userId: string, contactEmail: string): Promise<{ authorizationUrl: string; reference: string }> {
    const plan = await this.getOrCreateParentPlan()
    if (!plan.priceKobo) throw new ConflictException('Pricing hasn’t been configured yet — check back soon.')
    return this.createCheckout({ userId }, contactEmail, plan.priceKobo, 'parent-billing')
  }

  private async createCheckout(
    payer: { schoolId?: string; userId?: string },
    contactEmail: string,
    amountKobo: number,
    returnScreen: string,
    invoiceId?: string,
  ): Promise<{ authorizationUrl: string; reference: string }> {
    const reference = randomToken(16)
    await this.prisma.payment.create({ data: { schoolId: payer.schoolId, userId: payer.userId, invoiceId, reference, amountKobo } })

    if (this.config.get('PAYSTACK_MODE', { infer: true }) === 'simulated') {
      this.logger.log(`[simulated paystack] initialized ${reference} for ${payer.schoolId ? `school ${payer.schoolId}` : `user ${payer.userId}`}: ${amountKobo} kobo`)
      return { authorizationUrl: `simulated://paystack/${reference}`, reference }
    }

    const webUrl = this.config.get('PUBLIC_WEB_URL', { infer: true })
    const callbackUrl = `${webUrl}/pages/brighttwig/?billingReturn=${reference}#${returnScreen}`
    const res = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.config.get('PAYSTACK_SECRET_KEY', { infer: true })}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: contactEmail, amount: amountKobo, reference, callback_url: callbackUrl }),
    })
    const data = (await res.json()) as { status: boolean; data?: { authorization_url: string } }
    if (!res.ok || !data.status || !data.data) throw new Error('Paystack could not start a checkout session.')
    return { authorizationUrl: data.data.authorization_url, reference }
  }

  /** Confirms a payment directly with Paystack — a fallback in case the webhook is delayed or missed. */
  async verify(reference: string) {
    if (this.config.get('PAYSTACK_MODE', { infer: true }) === 'simulated') {
      return this.markPaid(reference)
    }

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${this.config.get('PAYSTACK_SECRET_KEY', { infer: true })}` },
    })
    const data = (await res.json()) as { status: boolean; data?: { status: string } }
    if (res.ok && data.status && data.data?.status === 'success') {
      return this.markPaid(reference)
    }
    return this.statusFor(reference)
  }

  /** Verifies the webhook body came from Paystack, using the raw request bytes (see main.ts's `rawBody: true`). */
  verifySignature(rawBody: Buffer, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false
    const expected = hmacSha512Hex(this.config.get('PAYSTACK_SECRET_KEY', { infer: true }), rawBody.toString('utf8'))
    return expected === signatureHeader
  }

  async markPaid(reference: string) {
    const payment = await this.prisma.payment.findUnique({ where: { reference } })
    if (!payment) throw new NotFoundException('Payment not found.')
    if (payment.status === 'SUCCESS') return this.statusFor(reference)

    const now = new Date()

    if (payment.invoiceId) {
      await this.prisma.$transaction([
        this.prisma.payment.update({ where: { id: payment.id }, data: { status: 'SUCCESS', paidAt: now } }),
        this.prisma.invoice.update({ where: { id: payment.invoiceId }, data: { status: 'PAID', paidAt: now } }),
      ])
      return this.statusFor(reference)
    }

    if (payment.userId) {
      const plan = await this.getOrCreateParentPlan()
      const periodMs = PERIOD_MS[plan.billingPeriod]
      await this.prisma.$transaction([
        this.prisma.payment.update({ where: { id: payment.id }, data: { status: 'SUCCESS', paidAt: now } }),
        this.prisma.user.update({
          where: { id: payment.userId },
          data: { subscriptionActive: true, subscriptionPeriodEnd: new Date(now.getTime() + periodMs) },
        }),
      ])
      return this.statusFor(reference)
    }

    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: payment.schoolId! } })
    const periodMs = PERIOD_MS[school.billingPeriod]

    await this.prisma.$transaction([
      this.prisma.payment.update({ where: { id: payment.id }, data: { status: 'SUCCESS', paidAt: now } }),
      this.prisma.school.update({
        where: { id: school.id },
        data: { status: 'ACTIVE', currentPeriodEnd: new Date(now.getTime() + periodMs) },
      }),
    ])
    return this.statusFor(reference)
  }

  /** Operator-issued refund — full or partial. Marks the payment REFUNDED; does not reverse an invoice/subscription's PAID/ACTIVE state (a human decides what that means for the school). */
  async refund(paymentId: string, amountKobo?: number, reason?: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } })
    if (!payment) throw new NotFoundException('Payment not found.')
    if (payment.status !== 'SUCCESS') throw new ConflictException('Only a successful payment can be refunded.')
    const refundAmount = amountKobo ?? payment.amountKobo
    if (refundAmount <= 0 || refundAmount > payment.amountKobo) throw new ConflictException('Refund amount must be between 1 and the original payment.')

    let refundReference = `simulated-refund-${randomToken(8)}`
    if (this.config.get('PAYSTACK_MODE', { infer: true }) !== 'simulated') {
      const res = await fetch('https://api.paystack.co/refund', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.get('PAYSTACK_SECRET_KEY', { infer: true })}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transaction: payment.reference, amount: refundAmount, customer_note: reason }),
      })
      const data = (await res.json()) as { status: boolean; data?: { id: number } }
      if (!res.ok || !data.status) throw new Error('Paystack could not process that refund.')
      refundReference = String(data.data?.id ?? refundReference)
    }

    await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: 'REFUNDED', refundedAmountKobo: refundAmount, refundReference, refundedAt: new Date() },
    })
    return this.statusFor(payment.reference)
  }

  async statusFor(reference: string) {
    const payment = await this.prisma.payment.findUnique({ where: { reference } })
    if (!payment) throw new NotFoundException('Payment not found.')
    return {
      reference: payment.reference,
      status: payment.status,
      amountKobo: payment.amountKobo,
      refundedAmountKobo: payment.refundedAmountKobo,
    }
  }

  /** For a subscription-payment receipt: the payment, scoped to the school that owns it. */
  async paymentForReceipt(schoolId: string, reference: string) {
    const payment = await this.prisma.payment.findUnique({ where: { reference } })
    if (!payment || payment.schoolId !== schoolId) throw new NotFoundException('Payment not found.')
    if (payment.status !== 'SUCCESS' || !payment.paidAt) throw new ConflictException('This payment hasn’t succeeded yet.')
    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    return {
      schoolName: school.name,
      reference: payment.reference,
      paidAt: payment.paidAt.toISOString(),
      amountKobo: payment.amountKobo,
      billingPeriod: school.billingPeriod,
    }
  }

  /** For the ops screen: every payment for a school (subscription and invoices alike), so one can be picked to refund. */
  async listPaymentsForOps(schoolId: string) {
    const payments = await this.prisma.payment.findMany({
      where: { schoolId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return payments.map((p) => ({
      id: p.id,
      invoiceId: p.invoiceId,
      reference: p.reference,
      amountKobo: p.amountKobo,
      status: p.status,
      paidAt: p.paidAt?.toISOString() ?? null,
      refundedAmountKobo: p.refundedAmountKobo,
      refundedAt: p.refundedAt?.toISOString() ?? null,
    }))
  }

  async billingStatusFor(schoolId: string) {
    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    const payments = await this.prisma.payment.findMany({
      where: { schoolId, invoiceId: null },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })
    return {
      status: school.status,
      currentPeriodEnd: school.currentPeriodEnd?.toISOString() ?? null,
      manualOverride: school.manualOverride,
      payments: payments.map((p) => ({
        id: p.id,
        reference: p.reference,
        amountKobo: p.amountKobo,
        status: p.status,
        paidAt: p.paidAt?.toISOString() ?? null,
        refundedAmountKobo: p.refundedAmountKobo,
      })),
    }
  }

  async parentBillingStatusFor(userId: string) {
    const [user, plan, payments] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId } }),
      this.getOrCreateParentPlan(),
      this.prisma.payment.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 10 }),
    ])
    return {
      subscriptionActive: user.subscriptionActive,
      subscriptionPeriodEnd: user.subscriptionPeriodEnd?.toISOString() ?? null,
      trialEndsAt: user.trialEndsAt?.toISOString() ?? null,
      plan: { priceKobo: plan.priceKobo, billingPeriod: plan.billingPeriod },
      payments: payments.map((p) => ({
        id: p.id,
        reference: p.reference,
        amountKobo: p.amountKobo,
        status: p.status,
        paidAt: p.paidAt?.toISOString() ?? null,
        refundedAmountKobo: p.refundedAmountKobo,
      })),
    }
  }

  /** For a parent subscription-payment receipt: the payment, scoped to the parent who owns it. */
  async parentPaymentForReceipt(userId: string, reference: string) {
    const payment = await this.prisma.payment.findUnique({ where: { reference } })
    if (!payment || payment.userId !== userId) throw new NotFoundException('Payment not found.')
    if (payment.status !== 'SUCCESS' || !payment.paidAt) throw new ConflictException('This payment hasn’t succeeded yet.')
    const [user, plan] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId } }),
      this.getOrCreateParentPlan(),
    ])
    return {
      parentName: user.parentName,
      reference: payment.reference,
      paidAt: payment.paidAt.toISOString(),
      amountKobo: payment.amountKobo,
      billingPeriod: plan.billingPeriod,
    }
  }
}
