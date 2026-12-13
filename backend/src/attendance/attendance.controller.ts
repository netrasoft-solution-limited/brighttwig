import { Body, Controller, ForbiddenException, Get, Module, Post, Query, UseGuards } from '@nestjs/common'
import type { AttendanceStatus } from '@prisma/client'
import { ArrayMaxSize, IsArray, IsIn, IsString, Matches, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { AttendanceService } from './attendance.service'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

class DateQuery {
  @IsString()
  @Matches(DATE_PATTERN, { message: 'date must be YYYY-MM-DD.' })
  date!: string
}

class AttendanceEntry {
  @IsString()
  childId!: string

  @IsIn(['PRESENT', 'ABSENT', 'LATE'])
  status!: AttendanceStatus
}

class MarkAttendanceBody {
  @IsString()
  @Matches(DATE_PATTERN, { message: 'date must be YYYY-MM-DD.' })
  date!: string

  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => AttendanceEntry)
  entries!: AttendanceEntry[]
}

@Controller('classroom/attendance')
@UseGuards(AuthGuard)
export class AttendanceController {
  constructor(private readonly attendance: AttendanceService) {}

  @Get()
  roster(@Query() query: DateQuery, @CurrentUser() user: AuthUser) {
    if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can view attendance.')
    return this.attendance.rosterForDate(user.id, query.date)
  }

  @Post()
  mark(@Body() body: MarkAttendanceBody, @CurrentUser() user: AuthUser) {
    if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can mark attendance.')
    return this.attendance.mark(user.id, body.date, body.entries)
  }
}

@Module({
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
