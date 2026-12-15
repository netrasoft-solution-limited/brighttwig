import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Prisma, type BillingPeriod, type SchoolPricingModel, type SchoolStatus } from '@prisma/client'
import type { Env } from '../config/env'
import { hashPassword, familyCode, randomToken, sha256 } from '../common/crypto'
import { ClassroomService } from '../classroom/classroom.service'
import { EmailService } from '../messaging/email.service'
import { PrismaService } from '../prisma/prisma.service'

const INVITE_TTL_MS = 7 * 24 * 60 * 60_000

@Injectable()
export class SchoolsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly classrooms: ClassroomService,
    private readonly email: EmailService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Creates a new, PENDING school plus its first admin account. */
  async signUp(schoolName: string, adminName: string, email: string, password: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) throw new ConflictException('That email already has a BrightTwig account. Log in instead?')

    const passwordHash = await hashPassword(password)
    return this.prisma.$transaction(async (tx) => {
      const school = await tx.school.create({ data: { name: schoolName, contactEmail: email } })
      const admin = await tx.user.create({
        data: { parentName: adminName, email, passwordHash, role: 'SCHOOL_ADMIN', schoolId: school.id },
      })
      return admin
    })
  }

  async overviewFor(schoolId: string) {
    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    const classrooms = await this.prisma.classroom.findMany({
      where: { schoolId },
      include: { teacher: true, _count: { select: { children: true } } },
      orderBy: { createdAt: 'asc' },
    })
    return {
      id: school.id,
      name: school.name,
      status: school.status,
      pricingModel: school.pricingModel,
      seatLimit: school.seatLimit,
      flatPriceKobo: school.flatPriceKobo,
      pricePerChildKobo: school.pricePerChildKobo,
      billingPeriod: school.billingPeriod,
      currentPeriodEnd: school.currentPeriodEnd?.toISOString() ?? null,
      classrooms: classrooms.map((c) => ({
        id: c.id,
        name: c.name,
        classLevel: c.classLevel,
        teacherName: c.teacher?.parentName ?? null,
        teacherEmail: c.teacher?.email ?? null,
        childCount: c._count.children,
      })),
    }
  }

  /** Throws unless this classroom belongs to this school — never reveals whether it exists for someone else. */
  private async assertOwnedClassroom(schoolId: string, classroomId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { id: classroomId } })
    if (!classroom || classroom.schoolId !== schoolId) throw new NotFoundException('Classroom not found.')
    return classroom
  }

  createClassroom(schoolId: string, name: string, classLevel: number) {
    return this.classrooms.createForSchool(schoolId, name, classLevel)
  }

  async inviteTeacher(schoolId: string, classroomId: string, email: string) {
    await this.assertOwnedClassroom(schoolId, classroomId)
    const normalized = email.trim().toLowerCase()
    const existingUser = await this.prisma.user.findUnique({ where: { email: normalized } })
    if (existingUser) throw new ConflictException('That email already has a BrightTwig account.')

    const token = randomToken(32)
    await this.prisma.teacherInvite.create({
      data: {
        schoolId,
        classroomId,
        email: normalized,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + INVITE_TTL_MS),
      },
    })

    const webUrl = this.config.get('PUBLIC_WEB_URL', { infer: true })
    const link = `${webUrl}/pages/brighttwig/?inviteToken=${token}#teacher-invite`
    await this.email.send({
      to: normalized,
      subject: 'You’re invited to teach on BrightTwig',
      text: `You’ve been invited to run a classroom on BrightTwig.\n\nAccept your invite here:\n${link}\n\nThis link expires in 7 days.`,
    })
  }

  async acceptTeacherInvite(rawToken: string, name: string, password: string) {
    const tokenHash = sha256(rawToken)
    const invite = await this.prisma.teacherInvite.findUnique({ where: { tokenHash } })
    const fail = () => new UnauthorizedException('That invite link is wrong or has expired.')
    if (!invite || invite.acceptedAt || invite.expiresAt <= new Date()) throw fail()

    const existingUser = await this.prisma.user.findUnique({ where: { email: invite.email } })
    if (existingUser) throw new ConflictException('That email already has a BrightTwig account. Log in instead?')

    const passwordHash = await hashPassword(password)
    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { parentName: name.trim(), email: invite.email, passwordHash, role: 'TEACHER' },
      })
      await tx.classroom.update({ where: { id: invite.classroomId }, data: { teacherId: created.id } })
      await tx.teacherInvite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } })
      return created
    })
    return user
  }

  async enrollChildren(schoolId: string, classroomId: string, names: string[]) {
    const classroom = await this.assertOwnedClassroom(schoolId, classroomId)
    const validNames = names.map((n) => n.trim()).filter(Boolean)
    await this.assertWithinSeatLimit(schoolId, validNames.length)
    const created: { name: string; familyCode: string }[] = []

    for (const rawName of names) {
      const name = rawName.trim()
      if (!name) continue
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          const code = familyCode()
          await this.prisma.child.create({
            data: { schoolId, classroomId, name, class: classroom.classLevel, familyCode: code },
          })
          created.push({ name, familyCode: code })
          break
        } catch (err) {
          const isCodeClash = err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
          if (!isCodeClash) throw err
          if (attempt === 4) throw new Error('Could not generate a unique family code after 5 attempts.')
        }
      }
    }
    return created
  }

  async rosterForClassroom(schoolId: string, classroomId: string) {
    await this.assertOwnedClassroom(schoolId, classroomId)
    const children = await this.prisma.child.findMany({
      where: { classroomId },
      orderBy: { name: 'asc' },
    })
    return children.map((c) => ({
      id: c.id,
      name: c.name,
      familyCode: c.familyCode,
      claimed: c.claimedAt !== null,
    }))
  }

  private shapeForOps(s: {
    id: string
    name: string
    contactEmail: string
    status: SchoolStatus
    pricingModel: SchoolPricingModel
    seatLimit: number | null
    flatPriceKobo: number | null
    pricePerChildKobo: number | null
    billingPeriod: BillingPeriod
    currentPeriodEnd: Date | null
    manualOverride: boolean
    _count: { classrooms: number; children: number }
  }) {
    return {
      id: s.id,
      name: s.name,
      contactEmail: s.contactEmail,
      status: s.status,
      pricingModel: s.pricingModel,
      seatLimit: s.seatLimit,
      flatPriceKobo: s.flatPriceKobo,
      pricePerChildKobo: s.pricePerChildKobo,
      billingPeriod: s.billingPeriod,
      currentPeriodEnd: s.currentPeriodEnd?.toISOString() ?? null,
      manualOverride: s.manualOverride,
      classroomCount: s._count.classrooms,
      childCount: s._count.children,
    }
  }

  /** For the internal ops screen: every school's current billing configuration. */
  async listAllForOps() {
    const schools = await this.prisma.school.findMany({
      include: { _count: { select: { classrooms: true, children: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return schools.map((s) => this.shapeForOps(s))
  }

  /** For the internal ops screen: every school negotiates its own terms, set here rather than self-serve. */
  async updateBillingForOps(
    schoolId: string,
    patch: {
      status?: SchoolStatus
      pricingModel?: SchoolPricingModel
      seatLimit?: number | null
      flatPriceKobo?: number | null
      pricePerChildKobo?: number | null
      billingPeriod?: BillingPeriod
      manualOverride?: boolean
    },
  ) {
    await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    const updated = await this.prisma.school.update({
      where: { id: schoolId },
      data: patch,
      include: { _count: { select: { classrooms: true, children: true } } },
    })
    return this.shapeForOps(updated)
  }

  /** Caps how many children a school can enroll in total, per its seat limit (when that's the pricing model). */
  async assertWithinSeatLimit(schoolId: string, addingCount: number) {
    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    if (school.pricingModel !== 'FLAT_SEAT_LIMIT' || !school.seatLimit) return
    const current = await this.prisma.child.count({ where: { schoolId } })
    if (current + addingCount > school.seatLimit) {
      throw new ConflictException(`This school's plan covers up to ${school.seatLimit} children.`)
    }
  }
}
