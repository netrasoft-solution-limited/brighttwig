import { Controller, ForbiddenException, Get, Module, Param, Post, Res, UseGuards } from '@nestjs/common'
import { IsUUID } from 'class-validator'
import type { Response } from 'express'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { PaymentsModule } from '../payments/payments.controller'
import { FinanceService } from './finance.service'
import { streamReceiptPdf } from './receipt-pdf'

class InvoiceIdParam {
  @IsUUID()
  id!: string
}

function requireSchoolAdmin(user: AuthUser): string {
  if (user.role !== 'SCHOOL_ADMIN' || !user.schoolId) throw new ForbiddenException('Only a school admin account can do this.')
  return user.schoolId
}

@Controller('schools/invoices')
@UseGuards(AuthGuard)
export class SchoolInvoicesController {
  constructor(private readonly finance: FinanceService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.finance.listForSchool(schoolId)
  }

  @Get(':id')
  detail(@Param() params: InvoiceIdParam, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.finance.detail(schoolId, params.id)
  }

  @Post(':id/checkout')
  checkout(@Param() params: InvoiceIdParam, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.finance.checkout(schoolId, params.id, user.email)
  }

  @Get(':id/receipt')
  async receipt(@Param() params: InvoiceIdParam, @CurrentUser() user: AuthUser, @Res() res: Response) {
    const schoolId = requireSchoolAdmin(user)
    const invoice = await this.finance.detail(schoolId, params.id)
    if (invoice.status !== 'PAID' || !invoice.paidAt) throw new ForbiddenException('This invoice hasn’t been paid yet.')
    const schoolName = await this.finance.schoolNameFor(schoolId)
    streamReceiptPdf(res, {
      schoolName,
      title: invoice.title,
      reference: invoice.id,
      paidAt: invoice.paidAt,
      items: invoice.items,
      totalKobo: invoice.totalKobo,
    })
  }
}

@Module({
  imports: [PaymentsModule],
  controllers: [SchoolInvoicesController],
  providers: [FinanceService],
  exports: [FinanceService],
})
export class FinanceModule {}
