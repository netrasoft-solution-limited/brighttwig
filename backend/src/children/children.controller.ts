import { Body, Controller, ForbiddenException, Get, Module, Param, Post, UnauthorizedException, UseGuards } from '@nestjs/common'
import { IsInt, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { RateLimiter } from '../common/rate-limit'
import { ChildrenService } from './children.service'

class CreateChildBody {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string

  @IsInt()
  @Min(1)
  @Max(5)
  class!: number
}

class ClaimBody {
  @IsString()
  @Matches(/^[A-Za-z2-9]{8}$/, { message: 'That doesn’t look like a family code.' })
  code!: string
}

class ChildIdParam {
  @IsUUID()
  childId!: string
}

class PinBody {
  @IsString()
  @Matches(/^\d{4}$/, { message: 'Use a 4-digit PIN.' })
  pin!: string
}

const summarize = (c: {
  id: string
  name: string
  class: number
  streak: number
  avatarUrl: string | null
  classroomId: string | null
  pinHash: string | null
}) => ({
  id: c.id,
  name: c.name,
  class: c.class,
  streak: c.streak,
  avatarUrl: c.avatarUrl,
  hasClassroom: c.classroomId !== null,
  hasPin: c.pinHash !== null,
})

@Controller('children')
@UseGuards(AuthGuard)
export class ChildrenController {
  constructor(
    private readonly children: ChildrenService,
    private readonly limiter: RateLimiter,
  ) {}

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account has children.')
    return (await this.children.listFor(user.id)).map(summarize)
  }

  @Post()
  async create(@Body() body: CreateChildBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can add a child.')
    const child = await this.children.create(user.id, body.name.trim(), body.class)
    return summarize(child)
  }

  @Post('claim')
  async claim(@Body() body: ClaimBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can claim a child.')
    const child = await this.children.claim(user.id, body.code)
    return summarize(child)
  }

  /** A parent sets or changes the PIN their child uses to open "kid mode" themselves. */
  @Post(':childId/pin')
  async setPin(@Param() params: ChildIdParam, @Body() body: PinBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can set a child’s PIN.')
    await this.children.setPin(user.id, params.childId, body.pin)
    return { ok: true }
  }

  /** The child enters this themselves, on the family's own signed-in device, to reach "kid mode". */
  @Post(':childId/pin/verify')
  async verifyPin(@Param() params: ChildIdParam, @Body() body: PinBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can do this.')
    await this.limiter.hit(`kid-pin:${params.childId}`, 5, 900, 'Too many tries. Ask a grown-up to wait 15 minutes.')
    const ok = await this.children.verifyPin(user.id, params.childId, body.pin)
    if (!ok) throw new UnauthorizedException('That PIN doesn’t match.')
    return { ok: true }
  }
}

@Module({
  controllers: [ChildrenController],
  providers: [ChildrenService, RateLimiter],
  exports: [ChildrenService],
})
export class ChildrenModule {}
