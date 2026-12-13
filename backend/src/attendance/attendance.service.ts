import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import type { AttendanceStatus } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

/** Midnight UTC for a "YYYY-MM-DD" string, so a date picked in the browser lands on the right calendar day regardless of server timezone. */
function parseDate(raw: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)
  if (!match) throw new ForbiddenException('That date isn’t valid.')
  const [, y, m, d] = match
  return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)))
}

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private async classroomFor(teacherId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { teacherId } })
    if (!classroom) throw new NotFoundException('No classroom set up yet.')
    return classroom
  }

  async rosterForDate(teacherId: string, rawDate: string) {
    const classroom = await this.classroomFor(teacherId)
    const date = parseDate(rawDate)

    const [children, records] = await Promise.all([
      this.prisma.child.findMany({ where: { classroomId: classroom.id }, orderBy: { name: 'asc' } }),
      this.prisma.attendanceRecord.findMany({ where: { classroomId: classroom.id, date } }),
    ])

    const byChild = new Map(records.map((r) => [r.childId, r.status]))
    return children.map((c) => ({
      id: c.id,
      name: c.name,
      avatarUrl: c.avatarUrl,
      status: byChild.get(c.id) ?? null,
    }))
  }

  async mark(teacherId: string, rawDate: string, entries: { childId: string; status: AttendanceStatus }[]) {
    const classroom = await this.classroomFor(teacherId)
    const date = parseDate(rawDate)

    const classroomChildren = await this.prisma.child.findMany({
      where: { classroomId: classroom.id, id: { in: entries.map((e) => e.childId) } },
      select: { id: true },
    })
    const validIds = new Set(classroomChildren.map((c) => c.id))

    for (const entry of entries) {
      if (!validIds.has(entry.childId)) continue // silently skip anyone not in this classroom, rather than letting a bad id fail the whole batch
      await this.prisma.attendanceRecord.upsert({
        where: { childId_date: { childId: entry.childId, date } },
        create: { childId: entry.childId, classroomId: classroom.id, date, status: entry.status },
        update: { status: entry.status, markedAt: new Date() },
      })
    }

    return this.rosterForDate(teacherId, rawDate)
  }
}
