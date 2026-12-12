import { Body, ConflictException, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common'
import { IsEmail, IsInt, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator'
import type { Request, Response } from 'express'
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from '../common/crypto'
import { ClassroomService } from '../classroom/classroom.service'
import { EmailService } from '../messaging/email.service'
import { RateLimiter } from '../common/rate-limit'
import { PrismaService } from '../prisma/prisma.service'
import { PasswordResetService } from './password-reset.service'
import { AuthGuard, CurrentUser } from './guards'
import { SessionService, type AuthUser } from './session.service'
import { UsersService } from './users.service'

const clientIp = (req: Request) => req.ip ?? 'unknown'

class EmailBody {
  @IsEmail()
  @MaxLength(254)
  email!: string
}

class ResetPasswordBody extends EmailBody {
  @Matches(/^\d{6}$/)
  code!: string

  @IsString()
  @MinLength(8, { message: 'Use at least 8 characters for your password.' })
  @MaxLength(200)
  password!: string
}

class SignUpBody {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  parentName!: string

  @IsEmail()
  @MaxLength(254)
  email!: string

  @IsString()
  @MinLength(8, { message: 'Use at least 8 characters for your password.' })
  @MaxLength(200)
  password!: string

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  childName!: string

  @IsInt()
  @Min(1)
  @Max(5)
  childClass!: number
}

class TeacherSignUpBody {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string

  @IsEmail()
  @MaxLength(254)
  email!: string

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

class LogInBody {
  @IsEmail()
  @MaxLength(254)
  email!: string

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  password!: string
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
    private readonly users: UsersService,
    private readonly limiter: RateLimiter,
    private readonly resetCodes: PasswordResetService,
    private readonly mail: EmailService,
    private readonly classrooms: ClassroomService,
  ) {}

  @Post('signup')
  @HttpCode(201)
  async signUp(@Body() body: SignUpBody, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const email = body.email.trim().toLowerCase()
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) {
      throw new ConflictException('That email already has a BrightTwig account. Log in instead?')
    }

    const passwordHash = await hashPassword(body.password)
    const user = await this.prisma.user.create({
      data: {
        parentName: body.parentName.trim(),
        email,
        passwordHash,
        children: {
          create: { name: body.childName.trim(), class: body.childClass },
        },
      },
    })

    const session = await this.sessions.create(user.id, req)
    this.sessions.setCookie(res, session.token, session.expiresAt)
    return { account: await this.users.accountFor(user.id) }
  }

  @Post('teacher-signup')
  @HttpCode(201)
  async teacherSignUp(@Body() body: TeacherSignUpBody, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const email = body.email.trim().toLowerCase()
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) {
      throw new ConflictException('That email already has a BrightTwig account. Log in instead?')
    }

    const passwordHash = await hashPassword(body.password)
    const user = await this.prisma.user.create({
      data: { parentName: body.name.trim(), email, passwordHash, role: 'TEACHER' },
    })
    await this.classrooms.createForTeacher(user.id, body.classroomName.trim(), body.classLevel)

    const session = await this.sessions.create(user.id, req)
    this.sessions.setCookie(res, session.token, session.expiresAt)
    return { account: await this.users.accountFor(user.id) }
  }

  @Post('login')
  @HttpCode(200)
  async logIn(@Body() body: LogInBody, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const email = body.email.trim().toLowerCase()
    await this.limiter.hit(`login:email:${email}`, 5, 900, 'Too many sign-in attempts. Try again in 15 minutes.')
    await this.limiter.hit(`login:ip:${clientIp(req)}`, 30, 900, 'Too many sign-in attempts. Try again in 15 minutes.')

    const user = await this.prisma.user.findUnique({ where: { email } })
    // Always run the hash so response time doesn't reveal whether the email exists.
    const ok = await verifyPassword(body.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH)
    if (!user || !ok) throw new UnauthorizedException('That email and password don’t match.')

    const session = await this.sessions.create(user.id, req)
    this.sessions.setCookie(res, session.token, session.expiresAt)
    return { account: await this.users.accountFor(user.id) }
  }

  /**
   * Starts a password reset. The answer is the same whether or not the address
   * belongs to an account, so it can't be used to find out who has one.
   */
  @Post('password/forgot')
  @HttpCode(202)
  async forgotPassword(@Body() body: EmailBody, @Req() req: Request) {
    const email = body.email.trim().toLowerCase()
    await this.limiter.hit(`pw-forgot:ip:${clientIp(req)}`, 10, 900, 'Too many requests. Try again in 15 minutes.')
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (user) await this.resetCodes.send(user.id, email, clientIp(req)).catch(() => undefined)
    return { message: 'If that email belongs to a BrightTwig account, we’ve sent it a code.' }
  }

  @Post('password/reset')
  @HttpCode(200)
  async resetPassword(@Body() body: ResetPasswordBody) {
    const email = body.email.trim().toLowerCase()
    await this.limiter.hit(`pw-reset:email:${email}`, 10, 900, 'Too many attempts. Try again in 15 minutes.')
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user) throw new UnauthorizedException('That code is wrong or has expired.')
    await this.resetCodes.verify(user.id, email, body.code)

    const passwordHash = await hashPassword(body.password)
    await this.prisma.user.update({ where: { id: user.id }, data: { passwordHash } })
    await this.sessions.revokeAllFor(user.id)
    await this.mail
      .send({
        to: email,
        subject: 'Your BrightTwig password was changed',
        text: `Your BrightTwig password was just changed, and you were signed out everywhere.\n\nIf this wasn’t you, contact support straight away.`,
      })
      .catch(() => undefined)
    return { reset: true }
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user: AuthUser) {
    return { account: await this.users.accountFor(user.id) }
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async logOut(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
    await this.sessions.revoke(user.sessionId)
    this.sessions.clearCookie(res)
  }
}
