import { Controller, ForbiddenException, Get, Module, Res, UseGuards } from '@nestjs/common'
import type { Response } from 'express'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { streamCensusPdf } from './census-pdf'
import { ComplianceService } from './compliance.service'

function requireSchoolAdmin(user: AuthUser): string {
  if (user.role !== 'SCHOOL_ADMIN' || !user.schoolId) throw new ForbiddenException('Only a school admin account can do this.')
  return user.schoolId
}

@Controller('schools/compliance')
@UseGuards(AuthGuard)
export class ComplianceController {
  constructor(private readonly compliance: ComplianceService) {}

  @Get('census')
  async census(@CurrentUser() user: AuthUser, @Res() res: Response) {
    const schoolId = requireSchoolAdmin(user)
    const data = await this.compliance.census(schoolId)
    streamCensusPdf(res, data)
  }
}

@Module({
  controllers: [ComplianceController],
  providers: [ComplianceService],
})
export class ComplianceModule {}
