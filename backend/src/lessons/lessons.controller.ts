import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common'
import { IsBoolean, IsUUID } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { LessonsService } from './lessons.service'

class CompleteBody {
  @IsBoolean()
  mastered!: boolean
}

class LessonIdParam {
  @IsUUID()
  id!: string
}

@Controller()
@UseGuards(AuthGuard)
export class LessonsController {
  constructor(private readonly lessons: LessonsService) {}

  @Get('lessons/me')
  list(@CurrentUser() user: AuthUser) {
    return this.lessons.listForChild(user.id)
  }

  @Post('lessons/:id/complete')
  complete(@Param() params: LessonIdParam, @Body() body: CompleteBody, @CurrentUser() user: AuthUser) {
    return this.lessons.complete(user.id, params.id, body.mastered)
  }

  @Get('reports/weekly')
  weeklyReport(@CurrentUser() user: AuthUser) {
    return this.lessons.weeklyReport(user.id)
  }
}

@Module({
  controllers: [LessonsController],
  providers: [LessonsService],
})
export class LessonsModule {}
