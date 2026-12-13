import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { Env } from '../config/env'
import { hashPassword, randomToken, sha256 } from '../common/crypto'
import { ClassroomService } from '../classroom/classroom.service'
import { EmailService } from '../messaging/email.service'
import { PrismaService } from '../prisma/prisma.service'

const INVITE_TTL_MS = 7 * 24 * 60 * 60_000

@Injectable()
export class TutorsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly classrooms: ClassroomService,
    private readonly email: EmailService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async invite(email: string) {
    const normalized = email.trim().toLowerCase()
    const existingUser = await this.prisma.user.findUnique({ where: { email: normalized } })
    if (existingUser) throw new ConflictException('That email already has a BrightTwig account.')

    const token = randomToken(32)
    await this.prisma.tutorInvite.create({
      data: { email: normalized, tokenHash: sha256(token), expiresAt: new Date(Date.now() + INVITE_TTL_MS) },
    })

    const webUrl = this.config.get('PUBLIC_WEB_URL', { infer: true })
    const link = `${webUrl}/pages/brighttwig/?tutorInviteToken=${token}#tutor-invite`
    await this.email.send({
      to: normalized,
      subject: 'You’re invited to tutor on BrightTwig',
      text: `You’ve been invited to run a BrightTwig home classroom.\n\nAccept your invite here:\n${link}\n\nThis link expires in 7 days.`,
    })
  }

  async acceptInvite(rawToken: string, name: string, password: string, classroomName: string, classLevel: number) {
    const tokenHash = sha256(rawToken)
    const invite = await this.prisma.tutorInvite.findUnique({ where: { tokenHash } })
    const fail = () => new UnauthorizedException('That invite link is wrong or has expired.')
    if (!invite || invite.acceptedAt || invite.expiresAt <= new Date()) throw fail()

    const existingUser = await this.prisma.user.findUnique({ where: { email: invite.email } })
    if (existingUser) throw new ConflictException('That email already has a BrightTwig account. Log in instead?')

    const passwordHash = await hashPassword(password)
    const user = await this.prisma.user.create({
      data: { parentName: name.trim(), email: invite.email, passwordHash, role: 'TUTOR' },
    })
    await this.classrooms.createForTeacher(user.id, classroomName.trim(), classLevel)
    await this.prisma.tutorInvite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } })
    return user
  }

  /** For the internal ops screen: every tutor, invited or active, with their cohort if set up. */
  async listForOps() {
    const [tutors, invites] = await Promise.all([
      this.prisma.user.findMany({
        where: { role: 'TUTOR' },
        include: { classroom: { include: { _count: { select: { children: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.tutorInvite.findMany({ where: { acceptedAt: null }, orderBy: { createdAt: 'desc' } }),
    ])

    return {
      tutors: tutors.map((t) => ({
        id: t.id,
        name: t.parentName,
        email: t.email,
        classroom: t.classroom
          ? { name: t.classroom.name, classLevel: t.classroom.classLevel, code: t.classroom.code, childCount: t.classroom._count.children }
          : null,
      })),
      pendingInvites: invites
        .filter((i) => i.expiresAt > new Date())
        .map((i) => ({ id: i.id, email: i.email, createdAt: i.createdAt.toISOString() })),
    }
  }
}
