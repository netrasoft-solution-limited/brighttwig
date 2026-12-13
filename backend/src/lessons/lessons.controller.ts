import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common'
import { IsBoolean, IsUUID } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { ChildrenModule } from '../children/children.controller'
import type { AuthUser } from '../auth/session.service'
import { LessonsService } from './lessons.service'

class CompleteBody {
  @IsBoolean()
  mastered!: boolean
}

class ChildIdParam {
  @IsUUID()
  childId!: string
}

class ChildAndLessonIdParam extends ChildIdParam {
  @IsUUID()
  lessonId!: string
}

@Controller('children/:childId')
@UseGuards(AuthGuard)
export class LessonsController {
  constructor(private readonly lessons: LessonsService) {}

  @Get('lessons')
  list(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser) {
    return this.lessons.listForChild(user.id, params.childId)
  }

  @Post('lessons/:lessonId/complete')
  complete(@Param() params: ChildAndLessonIdParam, @Body() body: CompleteBody, @CurrentUser() user: AuthUser) {
    return this.lessons.complete(user.id, params.childId, params.lessonId, body.mastered)
  }

  @Get('reports/weekly')
  weeklyReport(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser) {
    return this.lessons.weeklyReport(user.id, params.childId)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [LessonsController],
  providers: [LessonsService],
})
export class LessonsModule {}
