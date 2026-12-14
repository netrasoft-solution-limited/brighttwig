import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Get,
  Injectable,
  Module,
  Param,
  Patch,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { BillingPeriod, SchoolPricingModel, SchoolStatus } from '@prisma/client'
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'
import type { Request } from 'express'
import type { Env } from '../config/env'
import { safeEqual } from '../common/crypto'
import { FinanceModule } from '../finance/finance.controller'
import { FinanceService } from '../finance/finance.service'
import { PaymentsModule } from '../payments/payments.controller'
import { PaystackService } from '../payments/paystack.service'
import { SchoolsModule } from '../schools/schools.controller'
import { SchoolsService } from '../schools/schools.service'

/** Gates the internal ops screen with one shared secret — not the regular cookie-session auth. There's no staff-account system; this is a solo-operator tool. */
@Injectable()
export class OpsGuard implements CanActivate {
  constructor(private readonly config: ConfigService<Env, true>) {}

  canActivate(ctx: ExecutionContext): boolean {
    const key = this.config.get('OPS_API_KEY', { infer: true })
    const req = ctx.switchToHttp().getRequest<Request>()
    const given = req.headers['x-ops-key']
    if (!key || typeof given !== 'string' || !safeEqual(given, key)) {
      throw new UnauthorizedException('Wrong or missing ops key.')
    }
    return true
  }
}

class SchoolIdParam {
  @IsUUID()
  id!: string
}

class UpdateBillingBody {
  @IsOptional()
  @IsIn(['PENDING', 'ACTIVE', 'SUSPENDED'])
  status?: SchoolStatus

  @IsOptional()
  @IsIn(['FLAT_SEAT_LIMIT', 'PER_CHILD'])
  pricingModel?: SchoolPricingModel

  @IsOptional()
  @IsInt()
  @Min(1)
  seatLimit?: number | null

  @IsOptional()
  @IsInt()
  @Min(0)
  flatPriceKobo?: number | null

  @IsOptional()
  @IsInt()
  @Min(0)
  pricePerChildKobo?: number | null

  @IsOptional()
  @IsIn(['MONTHLY', 'TERMLY', 'ANNUAL'])
  billingPeriod?: BillingPeriod

  @IsOptional()
  @IsBoolean()
  manualOverride?: boolean
}

class LineItemBody {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  description!: string

  @IsInt()
  @IsPositive()
  quantity!: number

  @IsInt()
  @Min(0)
  unitAmountKobo!: number
}

class CreateInvoiceBody {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LineItemBody)
  items!: LineItemBody[]
}

class SchoolAndInvoiceIdParam extends SchoolIdParam {
  @IsUUID()
  invoiceId!: string
}

class PaymentIdParam {
  @IsUUID()
  id!: string
}

class RefundBody {
  @IsOptional()
  @IsInt()
  @IsPositive()
  amountKobo?: number

  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string
}

class UpdateParentPlanBody {
  @IsOptional()
  @IsInt()
  @Min(0)
  priceKobo?: number

  @IsOptional()
  @IsIn(['MONTHLY', 'TERMLY', 'ANNUAL'])
  billingPeriod?: BillingPeriod

  @IsOptional()
  @IsInt()
  @Min(0)
  trialDays?: number | null
}

@Controller('ops/schools')
@UseGuards(OpsGuard)
export class OpsController {
  constructor(
    private readonly schools: SchoolsService,
    private readonly finance: FinanceService,
    private readonly paystack: PaystackService,
  ) {}

  @Get()
  list() {
    return this.schools.listAllForOps()
  }

  @Patch(':id/billing')
  update(@Param() params: SchoolIdParam, @Body() body: UpdateBillingBody) {
    return this.schools.updateBillingForOps(params.id, body)
  }

  @Get(':id/payments')
  listPayments(@Param() params: SchoolIdParam) {
    return this.paystack.listPaymentsForOps(params.id)
  }

  @Get(':id/invoices')
  listInvoices(@Param() params: SchoolIdParam) {
    return this.finance.listForSchool(params.id)
  }

  @Post(':id/invoices')
  createInvoice(@Param() params: SchoolIdParam, @Body() body: CreateInvoiceBody) {
    return this.finance.createInvoice(params.id, body.title.trim(), body.items)
  }

  @Post(':id/invoices/:invoiceId/void')
  voidInvoice(@Param() params: SchoolAndInvoiceIdParam) {
    return this.finance.voidInvoice(params.id, params.invoiceId)
  }
}

@Controller('ops/invoices')
@UseGuards(OpsGuard)
export class OpsInvoicesController {
  constructor(private readonly finance: FinanceService) {}

  @Get()
  listAll() {
    return this.finance.listAllForOps()
  }
}

@Controller('ops/payments')
@UseGuards(OpsGuard)
export class OpsPaymentsController {
  constructor(private readonly paystack: PaystackService) {}

  @Post(':id/refund')
  refund(@Param() params: PaymentIdParam, @Body() body: RefundBody) {
    return this.paystack.refund(params.id, body.amountKobo, body.reason)
  }
}

@Controller('ops/parent-plan')
@UseGuards(OpsGuard)
export class OpsParentPlanController {
  constructor(private readonly paystack: PaystackService) {}

  @Get()
  get() {
    return this.paystack.getOrCreateParentPlan()
  }

  @Patch()
  update(@Body() body: UpdateParentPlanBody) {
    return this.paystack.setParentPlan(body)
  }
}

@Module({
  imports: [SchoolsModule, FinanceModule, PaymentsModule],
  controllers: [OpsController, OpsInvoicesController, OpsPaymentsController, OpsParentPlanController],
  providers: [OpsGuard],
})
export class OpsModule {}
