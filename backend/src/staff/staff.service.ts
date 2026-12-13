import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  private shapeProfile(user: { id: string; parentName: string; email: string; phone: string | null; title: string | null; bio: string | null; staffSince: Date | null }) {
    return {
      id: user.id,
      name: user.parentName,
      email: user.email,
      phone: user.phone,
      title: user.title,
      bio: user.bio,
      staffSince: user.staffSince?.toISOString() ?? null,
    }
  }

  async myProfile(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })
    return this.shapeProfile(user)
  }

  async updateMyProfile(userId: string, patch: { phone?: string; bio?: string }) {
    const user = await this.prisma.user.update({ where: { id: userId }, data: patch })
    return this.shapeProfile(user)
  }

  /** Throws unless this teacher is assigned to a classroom at this school — the only link a teacher has to a school today. */
  private async assertTeacherInSchool(schoolId: string, teacherId: string) {
    const classroom = await this.prisma.classroom.findFirst({ where: { teacherId, schoolId } })
    if (!classroom) throw new NotFoundException('Staff member not found.')
  }

  /** For the school admin: every teacher currently assigned to one of this school's classrooms. */
  async listForSchool(schoolId: string) {
    const classrooms = await this.prisma.classroom.findMany({
      where: { schoolId, teacherId: { not: null } },
      include: { teacher: true },
    })
    return classrooms
      .filter((c) => c.teacher)
      .map((c) => ({ ...this.shapeProfile(c.teacher!), classroomName: c.name }))
  }

  async setTitle(schoolId: string, teacherId: string, title: string) {
    await this.assertTeacherInSchool(schoolId, teacherId)
    const user = await this.prisma.user.update({ where: { id: teacherId }, data: { title } })
    return this.shapeProfile(user)
  }

  async requestLeave(teacherId: string, startDateRaw: string, endDateRaw: string, reason?: string) {
    const startDate = new Date(startDateRaw)
    const endDate = new Date(endDateRaw)
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) throw new ConflictException('Those dates aren’t valid.')
    if (endDate < startDate) throw new ConflictException('End date must be on or after the start date.')
    return this.prisma.leaveRequest.create({ data: { teacherId, startDate, endDate, reason } })
  }

  myLeave(teacherId: string) {
    return this.prisma.leaveRequest.findMany({ where: { teacherId }, orderBy: { createdAt: 'desc' } })
  }

  /** For the school admin: every leave request from staff at this school, pending first. */
  async leaveForSchool(schoolId: string) {
    const classrooms = await this.prisma.classroom.findMany({
      where: { schoolId, teacherId: { not: null } },
      select: { teacherId: true },
    })
    const teacherIds = classrooms.map((c) => c.teacherId!).filter(Boolean)
    if (teacherIds.length === 0) return []
    const requests = await this.prisma.leaveRequest.findMany({
      where: { teacherId: { in: teacherIds } },
      include: { teacher: { select: { parentName: true } } },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    })
    return requests.map((r) => ({
      id: r.id,
      teacherName: r.teacher.parentName,
      startDate: r.startDate.toISOString(),
      endDate: r.endDate.toISOString(),
      reason: r.reason,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    }))
  }

  private async assertOwnedLeaveRequest(schoolId: string, leaveId: string) {
    const request = await this.prisma.leaveRequest.findUnique({ where: { id: leaveId } })
    if (!request) throw new NotFoundException('Leave request not found.')
    await this.assertTeacherInSchool(schoolId, request.teacherId)
    return request
  }

  async decideLeave(schoolId: string, leaveId: string, approve: boolean) {
    await this.assertOwnedLeaveRequest(schoolId, leaveId)
    return this.prisma.leaveRequest.update({
      where: { id: leaveId },
      data: { status: approve ? 'APPROVED' : 'DECLINED', decidedAt: new Date() },
    })
  }
}
