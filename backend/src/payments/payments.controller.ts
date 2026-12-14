import { Body, Controller, ForbiddenException, Get, HttpCode, Module, Param, Post, Req, Res, UseGuards } from '@nestjs/common'
import { IsString, MinLength } from 'class-validator'
import type { Request, Response } from 'express'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { streamReceiptPdf } from '../finance/receipt-pdf'
import { PaystackService } from './paystack.service'

class VerifyBody {
  @IsString()
  @MinLength(1)
  reference!: string
}

class ReferenceParam {
  @IsString()
  @MinLength(1)
  reference!: string
}

function requireSchoolAdmin(user: AuthUser): string {
  if (user.role !== 'SCHOOL_ADMIN' || !user.schoolId) throw new ForbiddenException('Only a school admin account can do this.')
  return user.schoolId
}

@Controller('schools/billing')
@UseGuards(AuthGuard)
export class BillingController {
  constructor(private readonly paystack: PaystackService) {}

  @Post('checkout')
  async checkout(@CurrentUser() user: AuthUser) {
    requireSchoolAdmin(user)
    const { authorizationUrl, reference } = await this.paystack.initialize(user.schoolId!, user.email)
    return { authorizationUrl, reference }
  }

  @Post('verify')
  async verify(@Body() body: VerifyBody, @CurrentUser() user: AuthUser) {
    requireSchoolAdmin(user)
    return this.paystack.verify(body.reference)
  }

  @Get('status')
  status(@CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.paystack.billingStatusFor(schoolId)
  }

  @Get('receipt/:reference')
  async receipt(@Param() params: ReferenceParam, @CurrentUser() user: AuthUser, @Res() res: Response) {
    const schoolId = requireSchoolAdmin(user)
    const payment = await this.paystack.paymentForReceipt(schoolId, params.reference)
    streamReceiptPdf(res, {
      schoolName: payment.schoolName,
      title: `BrightTwig subscription — ${payment.billingPeriod.toLowerCase()}`,
      reference: payment.reference,
      paidAt: payment.paidAt,
      items: [{ description: 'BrightTwig school subscription', quantity: 1, unitAmountKobo: payment.amountKobo }],
      totalKobo: payment.amountKobo,
    })
  }
}

function requireParent(user: AuthUser) {
  if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can do this.')
}

@Controller('parent/billing')
@UseGuards(AuthGuard)
export class ParentBillingController {
  constructor(private readonly paystack: PaystackService) {}

  @Post('checkout')
  async checkout(@CurrentUser() user: AuthUser) {
    requireParent(user)
    const { authorizationUrl, reference } = await this.paystack.initializeForParent(user.id, user.email)
    return { authorizationUrl, reference }
  }

  @Post('verify')
  async verify(@Body() body: VerifyBody, @CurrentUser() user: AuthUser) {
    requireParent(user)
    return this.paystack.verify(body.reference)
  }

  @Get('status')
  status(@CurrentUser() user: AuthUser) {
    requireParent(user)
    return this.paystack.parentBillingStatusFor(user.id)
  }

  @Get('receipt/:reference')
  async receipt(@Param() params: ReferenceParam, @CurrentUser() user: AuthUser, @Res() res: Response) {
    requireParent(user)
    const payment = await this.paystack.parentPaymentForReceipt(user.id, params.reference)
    streamReceiptPdf(res, {
      schoolName: payment.parentName,
      title: `BrightTwig subscription — ${payment.billingPeriod.toLowerCase()}`,
      reference: payment.reference,
      paidAt: payment.paidAt,
      items: [{ description: 'BrightTwig subscription', quantity: 1, unitAmountKobo: payment.amountKobo }],
      totalKobo: payment.amountKobo,
    })
  }
}

@Controller('payments')
export class WebhookController {
  constructor(private readonly paystack: PaystackService) {}

  @Post('paystack/webhook')
  @HttpCode(200)
  async webhook(@Req() req: Request & { rawBody?: Buffer }) {
    const signature = req.headers['x-paystack-signature'] as string | undefined
    if (!req.rawBody || !this.paystack.verifySignature(req.rawBody, signature)) {
      return { received: false }
    }
    const body = req.body as { event?: string; data?: { reference?: string } }
    if (body.event === 'charge.success' && body.data?.reference) {
      await this.paystack.markPaid(body.data.reference).catch(() => undefined)
    }
    return { received: true }
  }
}

@Module({
  controllers: [BillingController, ParentBillingController, WebhookController],
  providers: [PaystackService],
  exports: [PaystackService],
})
export class PaymentsModule {}
