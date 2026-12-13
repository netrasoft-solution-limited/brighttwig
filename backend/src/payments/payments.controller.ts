import { Body, Controller, ForbiddenException, Get, HttpCode, Module, Post, Req, UseGuards } from '@nestjs/common'
import { IsString, MinLength } from 'class-validator'
import type { Request } from 'express'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { PaystackService } from './paystack.service'

class VerifyBody {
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
  controllers: [BillingController, WebhookController],
  providers: [PaystackService],
  exports: [PaystackService],
})
export class PaymentsModule {}
