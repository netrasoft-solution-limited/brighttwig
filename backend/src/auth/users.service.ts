import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async accountFor(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })

    if (user.role === 'SCHOOL_ADMIN') {
      const school = user.schoolId ? await this.prisma.school.findUnique({ where: { id: user.schoolId } }) : null
      return {
        role: 'school_admin' as const,
        name: user.parentName,
        email: user.email,
        school: school
          ? { id: school.id, name: school.name, status: school.status, currentPeriodEnd: school.currentPeriodEnd?.toISOString() ?? null }
          : null,
      }
    }

    if (user.role === 'TEACHER' || user.role === 'TUTOR') {
      const classroom = await this.prisma.classroom.findUnique({ where: { teacherId: userId } })
      return {
        role: user.role === 'TUTOR' ? ('tutor' as const) : ('teacher' as const),
        name: user.parentName,
        email: user.email,
        classroom: classroom
          ? { name: classroom.name, classLevel: classroom.classLevel, code: classroom.code, coverPhotoUrl: classroom.coverPhotoUrl }
          : null,
      }
    }

    const children = await this.prisma.child.findMany({
      where: { parentId: userId },
      orderBy: { createdAt: 'asc' },
    })
    return {
      role: 'parent' as const,
      parentName: user.parentName,
      email: user.email,
      children: children.map((c) => ({
        id: c.id,
        name: c.name,
        class: c.class,
        streak: c.streak,
        avatarUrl: c.avatarUrl,
        hasClassroom: c.classroomId !== null,
        hasPin: c.pinHash !== null,
      })),
    }
  }
}
