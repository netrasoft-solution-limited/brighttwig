import { Body, Controller, ForbiddenException, Get, Module, Param, Patch, Post, UseGuards } from '@nestjs/common'
import { IsDateString, IsInt, IsUUID, Max, Min } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { ChildrenModule } from '../children/children.controller'
import type { AuthUser } from '../auth/session.service'
import { LiveSessionsService } from './live-sessions.service'

class ScheduleBody {
  @IsDateString()
  scheduledAt!: string

  @IsInt()
  @Min(10)
  @Max(120)
  durationMinutes: number = 30
}

class SessionIdParam {
  @IsUUID()
  sessionId!: string
}

class ChildIdParam {
  @IsUUID()
  childId!: string
}

class JoinParams {
  @IsUUID()
  childId!: string

  @IsUUID()
  sessionId!: string
}

const assertTeacher = (user: AuthUser) => {
  if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can manage live classes.')
}

@Controller('classroom/live-sessions')
@UseGuards(AuthGuard)
export class TeacherLiveSessionsController {
  constructor(private readonly liveSessions: LiveSessionsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    assertTeacher(user)
    return this.liveSessions.listForTeacher(user.id)
  }

  @Post()
  schedule(@Body() body: ScheduleBody, @CurrentUser() user: AuthUser) {
    assertTeacher(user)
    return this.liveSessions.schedule(user.id, new Date(body.scheduledAt), body.durationMinutes)
  }

  @Patch(':sessionId/cancel')
  cancel(@Param() params: SessionIdParam, @CurrentUser() user: AuthUser) {
    assertTeacher(user)
    return this.liveSessions.cancel(user.id, params.sessionId)
  }
}

@Controller('children/:childId/live-sessions')
@UseGuards(AuthGuard)
export class ChildLiveSessionsController {
  constructor(private readonly liveSessions: LiveSessionsService) {}

  @Get()
  list(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can view live classes.')
    return this.liveSessions.listForChild(user.id, params.childId)
  }

  @Post(':sessionId/join')
  join(@Param() params: JoinParams, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can join a live class.')
    return this.liveSessions.roomFor(user.id, params.childId, params.sessionId)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [TeacherLiveSessionsController, ChildLiveSessionsController],
  providers: [LiveSessionsService],
  exports: [LiveSessionsService],
})
export class LiveSessionsModule {}
