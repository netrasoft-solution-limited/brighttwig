import { Body, Controller, ForbiddenException, Get, Module, Post, UseGuards } from '@nestjs/common'
import { IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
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

const summarize = (c: { id: string; name: string; class: number; streak: number; avatarUrl: string | null; classroomId: string | null }) => ({
  id: c.id,
  name: c.name,
  class: c.class,
  streak: c.streak,
  avatarUrl: c.avatarUrl,
  hasClassroom: c.classroomId !== null,
})

@Controller('children')
@UseGuards(AuthGuard)
export class ChildrenController {
  constructor(private readonly children: ChildrenService) {}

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
}

@Module({
  controllers: [ChildrenController],
  providers: [ChildrenService],
  exports: [ChildrenService],
})
export class ChildrenModule {}
