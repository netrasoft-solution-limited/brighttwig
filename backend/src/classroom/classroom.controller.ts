import { Body, Controller, ForbiddenException, Get, Module, Param, Post, UseGuards } from '@nestjs/common'
import { IsString, IsUUID, Matches } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { ChildrenModule } from '../children/children.controller'
import type { AuthUser } from '../auth/session.service'
import { ClassroomService } from './classroom.service'

class JoinBody {
  @IsString()
  @Matches(/^[A-Za-z2-9]{6}$/, { message: 'That doesn’t look like a classroom code.' })
  code!: string
}

class ChildIdParam {
  @IsUUID()
  childId!: string
}

@Controller('children/:childId/classroom')
@UseGuards(AuthGuard)
export class ChildClassroomController {
  constructor(private readonly classrooms: ClassroomService) {}

  @Post('join')
  join(@Param() params: ChildIdParam, @Body() body: JoinBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can join a classroom.')
    return this.classrooms.join(user.id, params.childId, body.code)
  }
}

@Controller('classroom')
@UseGuards(AuthGuard)
export class ClassroomController {
  constructor(private readonly classrooms: ClassroomService) {}

  @Get('roster')
  roster(@CurrentUser() user: AuthUser) {
    if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can view a roster.')
    return this.classrooms.rosterFor(user.id)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [ClassroomController, ChildClassroomController],
  providers: [ClassroomService],
  exports: [ClassroomService],
})
export class ClassroomModule {}
