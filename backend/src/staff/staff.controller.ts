import { Body, Controller, ForbiddenException, Get, Module, Param, Patch, Post, UseGuards } from '@nestjs/common'
import { IsISO8601, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { StaffService } from './staff.service'

class UpdateProfileBody {
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string
}

class RequestLeaveBody {
  @IsISO8601()
  startDate!: string

  @IsISO8601()
  endDate!: string

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string
}

class TeacherIdParam {
  @IsUUID()
  teacherId!: string
}

class TitleBody {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  title!: string
}

class LeaveIdParam {
  @IsUUID()
  id!: string
}

function requireTeacher(user: AuthUser) {
  if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can do this.')
}

function requireSchoolAdmin(user: AuthUser): string {
  if (user.role !== 'SCHOOL_ADMIN' || !user.schoolId) throw new ForbiddenException('Only a school admin account can do this.')
  return user.schoolId
}

@Controller('teacher')
@UseGuards(AuthGuard)
export class TeacherStaffController {
  constructor(private readonly staff: StaffService) {}

  @Get('profile')
  profile(@CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.staff.myProfile(user.id)
  }

  @Patch('profile')
  updateProfile(@Body() body: UpdateProfileBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.staff.updateMyProfile(user.id, body)
  }

  @Get('leave')
  myLeave(@CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.staff.myLeave(user.id)
  }

  @Post('leave')
  requestLeave(@Body() body: RequestLeaveBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.staff.requestLeave(user.id, body.startDate, body.endDate, body.reason)
  }
}

@Controller('schools/staff')
@UseGuards(AuthGuard)
export class SchoolStaffController {
  constructor(private readonly staff: StaffService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.staff.listForSchool(schoolId)
  }

  @Patch(':teacherId/title')
  setTitle(@Param() params: TeacherIdParam, @Body() body: TitleBody, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.staff.setTitle(schoolId, params.teacherId, body.title.trim())
  }
}

@Controller('schools/leave')
@UseGuards(AuthGuard)
export class SchoolLeaveController {
  constructor(private readonly staff: StaffService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.staff.leaveForSchool(schoolId)
  }

  @Post(':id/approve')
  approve(@Param() params: LeaveIdParam, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.staff.decideLeave(schoolId, params.id, true)
  }

  @Post(':id/decline')
  decline(@Param() params: LeaveIdParam, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.staff.decideLeave(schoolId, params.id, false)
  }
}

@Module({
  controllers: [TeacherStaffController, SchoolStaffController, SchoolLeaveController],
  providers: [StaffService],
  exports: [StaffService],
})
export class StaffModule {}
