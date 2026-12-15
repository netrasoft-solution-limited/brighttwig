import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { ChildrenService } from '../children/children.service'
import { liveSessionRoomName } from '../common/crypto'
import { PrismaService } from '../prisma/prisma.service'

/** Minutes either side of the scheduled window a join button is actually shown for. */
const JOIN_GRACE_MINUTES = 10

@Injectable()
export class LiveSessionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
  ) {}

  private async classroomForTeacher(teacherId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { teacherId } })
    if (!classroom) throw new NotFoundException('No classroom set up yet.')
    return classroom
  }

  async schedule(teacherId: string, scheduledAt: Date, durationMinutes: number) {
    const classroom = await this.classroomForTeacher(teacherId)
    if (scheduledAt.getTime() < Date.now() - 60_000) throw new ConflictException('Pick a time that hasn’t passed yet.')

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.liveSession.create({
          data: { classroomId: classroom.id, scheduledAt, durationMinutes, roomName: liveSessionRoomName() },
        })
      } catch (err) {
        const isRoomClash = err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
        if (!isRoomClash) throw err
      }
    }
    throw new Error('Could not generate a unique room name after 5 attempts.')
  }

  async listForTeacher(teacherId: string) {
    const classroom = await this.classroomForTeacher(teacherId)
    return this.prisma.liveSession.findMany({
      where: { classroomId: classroom.id },
      orderBy: { scheduledAt: 'desc' },
      take: 50,
    })
  }

  async cancel(teacherId: string, sessionId: string) {
    const classroom = await this.classroomForTeacher(teacherId)
    const session = await this.prisma.liveSession.findUnique({ where: { id: sessionId } })
    if (!session || session.classroomId !== classroom.id) throw new NotFoundException('Live class not found.')
    if (session.status === 'CANCELED') throw new ConflictException('Already canceled.')
    return this.prisma.liveSession.update({ where: { id: sessionId }, data: { status: 'CANCELED' } })
  }

  joinableNow(session: { scheduledAt: Date; durationMinutes: number; status: string }) {
    if (session.status === 'CANCELED') return false
    const graceMs = JOIN_GRACE_MINUTES * 60_000
    const start = session.scheduledAt.getTime() - graceMs
    const end = session.scheduledAt.getTime() + session.durationMinutes * 60_000 + graceMs
    const now = Date.now()
    return now >= start && now <= end
  }

  /** Every upcoming (or just-ended) live class for a child's classroom, from the parent/kid side. */
  async listForChild(parentId: string, childId: string) {
    const child = await this.children.assertOwned(parentId, childId)
    if (!child.classroomId) return []

    const since = new Date(Date.now() - 2 * 60 * 60_000)
    const sessions = await this.prisma.liveSession.findMany({
      where: { classroomId: child.classroomId, scheduledAt: { gte: since }, status: { not: 'CANCELED' } },
      orderBy: { scheduledAt: 'asc' },
    })

    return sessions.map((s) => ({
      id: s.id,
      scheduledAt: s.scheduledAt,
      durationMinutes: s.durationMinutes,
      roomName: s.roomName,
      joinableNow: this.joinableNow(s),
    }))
  }

  /** Re-checks the join window server-side right before handing back the room, rather than trusting the list call. */
  async roomFor(parentId: string, childId: string, sessionId: string) {
    const child = await this.children.assertOwned(parentId, childId)
    const session = await this.prisma.liveSession.findUnique({ where: { id: sessionId } })
    if (!session || session.classroomId !== child.classroomId) throw new NotFoundException('Live class not found.')
    if (!this.joinableNow(session)) throw new ForbiddenException('This live class isn’t open to join right now.')
    return { roomName: session.roomName }
  }
}
