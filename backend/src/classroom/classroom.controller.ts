import { Body, Controller, ForbiddenException, Get, Module, Post, UseGuards } from '@nestjs/common'
import { IsString, Matches } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { ClassroomService } from './classroom.service'

class JoinBody {
  @IsString()
  @Matches(/^[A-Za-z2-9]{6}$/, { message: 'That doesn’t look like a classroom code.' })
  code!: string
}

@Controller('classroom')
@UseGuards(AuthGuard)
export class ClassroomController {
  constructor(private readonly classrooms: ClassroomService) {}

  @Post('join')
  join(@Body() body: JoinBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can join a classroom.')
    return this.classrooms.join(user.id, body.code)
  }

  @Get('roster')
  roster(@CurrentUser() user: AuthUser) {
    if (user.role !== 'TEACHER') throw new ForbiddenException('Only a teacher account can view a roster.')
    return this.classrooms.rosterFor(user.id)
  }
}

@Module({
  controllers: [ClassroomController],
  providers: [ClassroomService],
  exports: [ClassroomService],
})
export class ClassroomModule {}
