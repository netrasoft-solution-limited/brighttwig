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
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { BillingPeriod, SchoolPricingModel, SchoolStatus } from '@prisma/client'
import { IsBoolean, IsIn, IsInt, IsOptional, IsUUID, Min } from 'class-validator'
import type { Request } from 'express'
import type { Env } from '../config/env'
import { safeEqual } from '../common/crypto'
import { SchoolsModule } from '../schools/schools.controller'
import { SchoolsService } from '../schools/schools.service'

/** Gates the internal ops screen with one shared secret — not the regular cookie-session auth. There's no staff-account system; this is a solo-operator tool. */
@Injectable()
class OpsGuard implements CanActivate {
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

@Controller('ops/schools')
@UseGuards(OpsGuard)
export class OpsController {
  constructor(private readonly schools: SchoolsService) {}

  @Get()
  list() {
    return this.schools.listAllForOps()
  }

  @Patch(':id/billing')
  update(@Param() params: SchoolIdParam, @Body() body: UpdateBillingBody) {
    return this.schools.updateBillingForOps(params.id, body)
  }
}

@Module({
  imports: [SchoolsModule],
  controllers: [OpsController],
  providers: [OpsGuard],
})
export class OpsModule {}
