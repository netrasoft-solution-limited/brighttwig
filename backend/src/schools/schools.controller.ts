import { Body, ConflictException, Controller, ForbiddenException, Get, HttpCode, Module, Param, Post, Req, Res, UseGuards } from '@nestjs/common'
import { ArrayMaxSize, IsArray, IsEmail, IsInt, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator'
import type { Request, Response } from 'express'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { SessionService, type AuthUser } from '../auth/session.service'
import { UsersService } from '../auth/users.service'
import { ClassroomModule } from '../classroom/classroom.controller'
import { MessagingModule } from '../messaging/email.service'
import { TimetableModule } from '../timetable/timetable.controller'
import { TimetableService } from '../timetable/timetable.service'
import { SchoolsService } from './schools.service'

class SchoolSignUpBody {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  schoolName!: string

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  adminName!: string

  @IsEmail()
  @MaxLength(254)
  email!: string

  @IsString()
  @MinLength(8, { message: 'Use at least 8 characters for your password.' })
  @MaxLength(200)
  password!: string
}

class CreateClassroomBody {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string

  @IsInt()
  @Min(1)
  @Max(5)
  classLevel!: number
}

class ClassroomIdParam {
  @IsUUID()
  id!: string
}

class InviteTeacherBody {
  @IsEmail()
  @MaxLength(254)
  email!: string
}

class EnrollChildrenBody {
  @IsArray()
  @ArrayMaxSize(200)
  @IsString({ each: true })
  @MaxLength(120, { each: true })
  names!: string[]
}

class AcceptInviteBody {
  @IsString()
  @MinLength(1)
  token!: string

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string

  @IsString()
  @MinLength(8, { message: 'Use at least 8 characters for your password.' })
  @MaxLength(200)
  password!: string
}

function requireSchoolAdmin(user: AuthUser): string {
  if (user.role !== 'SCHOOL_ADMIN' || !user.schoolId) throw new ForbiddenException('Only a school admin account can do this.')
  return user.schoolId
}

@Controller('schools')
export class SchoolsController {
  constructor(
    private readonly schools: SchoolsService,
    private readonly sessions: SessionService,
    private readonly users: UsersService,
    private readonly timetable: TimetableService,
  ) {}

  @Post('signup')
  @HttpCode(201)
  async signUp(@Body() body: SchoolSignUpBody, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const email = body.email.trim().toLowerCase()
    const admin = await this.schools.signUp(body.schoolName.trim(), body.adminName.trim(), email, body.password)
    const session = await this.sessions.create(admin.id, req)
    this.sessions.setCookie(res, session.token, session.expiresAt)
    return { account: await this.users.accountFor(admin.id) }
  }

  @Post('teacher-invite/accept')
  @HttpCode(201)
  async acceptInvite(@Body() body: AcceptInviteBody, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const user = await this.schools.acceptTeacherInvite(body.token, body.name, body.password)
    const session = await this.sessions.create(user.id, req)
    this.sessions.setCookie(res, session.token, session.expiresAt)
    return { account: await this.users.accountFor(user.id) }
  }

  @Get('me')
  @UseGuards(AuthGuard)
  overview(@CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.schools.overviewFor(schoolId)
  }

  @Post('classrooms')
  @UseGuards(AuthGuard)
  createClassroom(@Body() body: CreateClassroomBody, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.schools.createClassroom(schoolId, body.name.trim(), body.classLevel)
  }

  @Post('classrooms/:id/invite-teacher')
  @UseGuards(AuthGuard)
  async inviteTeacher(@Param() params: ClassroomIdParam, @Body() body: InviteTeacherBody, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    await this.schools.inviteTeacher(schoolId, params.id, body.email.trim().toLowerCase())
    return { invited: true }
  }

  @Post('classrooms/:id/children')
  @UseGuards(AuthGuard)
  async enrollChildren(@Param() params: ClassroomIdParam, @Body() body: EnrollChildrenBody, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    if (!body.names.some((n) => n.trim())) throw new ConflictException('Add at least one name.')
    return { children: await this.schools.enrollChildren(schoolId, params.id, body.names) }
  }

  @Get('classrooms/:id/children')
  @UseGuards(AuthGuard)
  roster(@Param() params: ClassroomIdParam, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.schools.rosterForClassroom(schoolId, params.id)
  }

  @Get('classrooms/:id/timetable')
  @UseGuards(AuthGuard)
  timetableFor(@Param() params: ClassroomIdParam, @CurrentUser() user: AuthUser) {
    const schoolId = requireSchoolAdmin(user)
    return this.timetable.forClassroom(schoolId, params.id)
  }
}

@Module({
  imports: [ClassroomModule, MessagingModule, TimetableModule],
  controllers: [SchoolsController],
  providers: [SchoolsService],
  exports: [SchoolsService],
})
export class SchoolsModule {}
