import { Controller, ForbiddenException, Get, Module, UseGuards } from '@nestjs/common'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { InsightsService } from './insights.service'

function requireSchoolAdmin(user: AuthUser): string {
  if (user.role !== 'SCHOOL_ADMIN' || !user.schoolId) throw new ForbiddenException('Only a school admin account can do this.')
  return user.schoolId
}

@Controller('schools/insights')
@UseGuards(AuthGuard)
export class InsightsController {
  constructor(private readonly insights: InsightsService) {}

  @Get()
  get(@CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.insights.forSchool(schoolId)
  }
}

@Module({
  controllers: [InsightsController],
  providers: [InsightsService],
})
export class InsightsModule {}
