import { Body, Controller, ForbiddenException, Get, Module, Post, UseGuards } from '@nestjs/common'
import { IsInt, IsISO8601, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { PayrollService } from './payroll.service'

class RecordPayslipBody {
  @IsUUID()
  teacherId!: string

  @IsISO8601()
  periodStart!: string

  @IsISO8601()
  periodEnd!: string

  @IsInt()
  @Min(0)
  @Max(1_000_000_000)
  grossKobo!: number

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1_000_000_000)
  deductionsKobo?: number

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string

  @IsISO8601()
  paidAt!: string
}

function requireTeacher(user: AuthUser) {
  if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can do this.')
}

function requireSchoolAdmin(user: AuthUser): string {
  if (user.role !== 'SCHOOL_ADMIN' || !user.schoolId) throw new ForbiddenException('Only a school admin account can do this.')
  return user.schoolId
}

@Controller('schools/payroll')
@UseGuards(AuthGuard)
export class SchoolPayrollController {
  constructor(private readonly payroll: PayrollService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.payroll.listForSchool(schoolId)
  }

  @Post()
  record(@Body() body: RecordPayslipBody, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.payroll.record(
      schoolId,
      body.teacherId,
      body.periodStart,
      body.periodEnd,
      body.grossKobo,
      body.deductionsKobo ?? 0,
      body.note,
      body.paidAt,
    )
  }
}

@Controller('teacher/payslips')
@UseGuards(AuthGuard)
export class TeacherPayslipsController {
  constructor(private readonly payroll: PayrollService) {}

  @Get()
  myPayslips(@CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.payroll.listForTeacher(user.id)
  }
}

@Module({
  controllers: [SchoolPayrollController, TeacherPayslipsController],
  providers: [PayrollService],
})
export class PayrollModule {}
