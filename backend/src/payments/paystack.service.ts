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
    const reference = randomToken(16)
    await this.prisma.payment.create({ data: { schoolId, reference, amountKobo } })

    if (this.config.get('PAYSTACK_MODE', { infer: true }) === 'simulated') {
      this.logger.log(`[simulated paystack] initialized ${reference} for school ${schoolId}: ${amountKobo} kobo`)
      return { authorizationUrl: `simulated://paystack/${reference}`, reference }
    }

    const webUrl = this.config.get('CORS_ORIGINS', { infer: true })[0] ?? ''
    const callbackUrl = `${webUrl}/pages/brighttwig/?billingReturn=${reference}#school-dashboard`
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

    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: payment.schoolId } })
    const periodMs = PERIOD_MS[school.billingPeriod]
    const now = new Date()

    await this.prisma.$transaction([
      this.prisma.payment.update({ where: { id: payment.id }, data: { status: 'SUCCESS', paidAt: now } }),
      this.prisma.school.update({
        where: { id: school.id },
        data: { status: 'ACTIVE', currentPeriodEnd: new Date(now.getTime() + periodMs) },
      }),
    ])
    return this.statusFor(reference)
  }

  async statusFor(reference: string) {
    const payment = await this.prisma.payment.findUnique({ where: { reference } })
    if (!payment) throw new NotFoundException('Payment not found.')
    return { reference: payment.reference, status: payment.status, amountKobo: payment.amountKobo }
  }

  async billingStatusFor(schoolId: string) {
    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    const payments = await this.prisma.payment.findMany({
      where: { schoolId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })
    return {
      status: school.status,
      currentPeriodEnd: school.currentPeriodEnd?.toISOString() ?? null,
      manualOverride: school.manualOverride,
      payments: payments.map((p) => ({ reference: p.reference, amountKobo: p.amountKobo, status: p.status, paidAt: p.paidAt?.toISOString() ?? null })),
    }
  }
}
