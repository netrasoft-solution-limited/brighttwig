import { Body, Controller, Get, HttpCode, Module, Post, Req, Res, UseGuards } from '@nestjs/common'
import { IsEmail, IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator'
import type { Request, Response } from 'express'
import { SessionService } from '../auth/session.service'
import { UsersService } from '../auth/users.service'
import { ClassroomModule } from '../classroom/classroom.controller'
import { MessagingModule } from '../messaging/email.service'
import { OpsGuard } from '../ops/ops.controller'
import { TutorsService } from './tutors.service'

class InviteTutorBody {
  @IsEmail()
  @MaxLength(254)
  email!: string
}

class AcceptTutorInviteBody {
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

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  classroomName!: string

  @IsInt()
  @Min(1)
  @Max(5)
  classLevel!: number
}

@Controller('ops/tutors')
@UseGuards(OpsGuard)
export class OpsTutorsController {
  constructor(private readonly tutors: TutorsService) {}

  @Get()
  list() {
    return this.tutors.listForOps()
  }

  @Post()
  async invite(@Body() body: InviteTutorBody) {
    await this.tutors.invite(body.email.trim().toLowerCase())
    return { invited: true }
  }
}

@Controller('auth/tutor-invite')
export class TutorInviteController {
  constructor(
    private readonly tutors: TutorsService,
    private readonly sessions: SessionService,
    private readonly users: UsersService,
  ) {}

  @Post('accept')
  @HttpCode(201)
  async accept(@Body() body: AcceptTutorInviteBody, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const user = await this.tutors.acceptInvite(body.token, body.name, body.password, body.classroomName.trim(), body.classLevel)
    const session = await this.sessions.create(user.id, req)
    this.sessions.setCookie(res, session.token, session.expiresAt)
    return { account: await this.users.accountFor(user.id) }
  }
}

@Module({
  imports: [ClassroomModule, MessagingModule],
  controllers: [OpsTutorsController, TutorInviteController],
  providers: [TutorsService, OpsGuard],
})
export class TutorsModule {}
