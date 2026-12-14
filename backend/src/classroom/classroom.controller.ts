import { Body, Controller, ForbiddenException, Get, Module, Param, Post, Query, UseGuards } from '@nestjs/common'
import { IsInt, IsString, IsUUID, Matches, Max, Min } from 'class-validator'
import { Type } from 'class-transformer'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { ChildrenModule } from '../children/children.controller'
import type { AuthUser } from '../auth/session.service'
import { ClassroomService } from './classroom.service'

class JoinBody {
  @IsString()
  @Matches(/^[A-Za-z2-9]{6}$/, { message: 'That doesn’t look like a classroom code.' })
  code!: string
}

class JoinTutorBody {
  @IsUUID()
  classroomId!: string
}

class ChildIdParam {
  @IsUUID()
  childId!: string
}

class ClassLevelQuery {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  classLevel!: number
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

  @Post('join-tutor')
  joinTutor(@Param() params: ChildIdParam, @Body() body: JoinTutorBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can join a tutor’s cohort.')
    return this.classrooms.joinTutorClassroom(user.id, params.childId, body.classroomId)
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

  @Get('tutors')
  tutors(@Query() query: ClassLevelQuery, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can browse tutors.')
    return this.classrooms.listTutors(query.classLevel)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [ClassroomController, ChildClassroomController],
  providers: [ClassroomService],
  exports: [ClassroomService],
})
export class ClassroomModule {}
