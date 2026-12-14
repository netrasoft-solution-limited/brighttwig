import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

export type CensusData = {
  schoolName: string
  generatedAt: string
  classrooms: { name: string; classLevel: number; teacherName: string | null; enrolledCount: number; present: number; absent: number; late: number }[]
  children: { name: string; classLevel: number; classroomName: string; enrolledAt: string }[]
  staff: { name: string; title: string | null; email: string; phone: string | null; staffSince: string | null }[]
}

@Injectable()
export class ComplianceService {
  constructor(private readonly prisma: PrismaService) {}

  async census(schoolId: string): Promise<CensusData> {
    const [school, classrooms] = await Promise.all([
      this.prisma.school.findUniqueOrThrow({ where: { id: schoolId }, select: { name: true } }),
      this.prisma.classroom.findMany({
        where: { schoolId },
        include: { teacher: { select: { parentName: true } }, children: true },
        orderBy: { name: 'asc' },
      }),
    ])

    const classroomIds = classrooms.map((c) => c.id)
    const attendance = classroomIds.length
      ? await this.prisma.attendanceRecord.groupBy({
          by: ['classroomId', 'status'],
          where: { classroomId: { in: classroomIds } },
          _count: { _all: true },
        })
      : []
    const countFor = (classroomId: string, status: string) =>
      attendance.find((a) => a.classroomId === classroomId && a.status === status)?._count._all ?? 0

    const teacherIds = classrooms.map((c) => c.teacherId).filter((id): id is string => Boolean(id))
    const staffUsers = teacherIds.length
      ? await this.prisma.user.findMany({
          where: { id: { in: teacherIds } },
          select: { parentName: true, title: true, email: true, phone: true, staffSince: true },
          orderBy: { parentName: 'asc' },
        })
      : []

    return {
      schoolName: school.name,
      generatedAt: new Date().toISOString(),
      classrooms: classrooms.map((c) => ({
        name: c.name,
        classLevel: c.classLevel,
        teacherName: c.teacher?.parentName ?? null,
        enrolledCount: c.children.length,
        present: countFor(c.id, 'PRESENT'),
        absent: countFor(c.id, 'ABSENT'),
        late: countFor(c.id, 'LATE'),
      })),
      children: classrooms.flatMap((c) =>
        c.children.map((child) => ({
          name: child.name,
          classLevel: child.class,
          classroomName: c.name,
          enrolledAt: child.createdAt.toISOString(),
        })),
      ),
      staff: staffUsers.map((u) => ({
        name: u.parentName,
        title: u.title,
        email: u.email,
        phone: u.phone,
        staffSince: u.staffSince?.toISOString() ?? null,
      })),
    }
  }
}
