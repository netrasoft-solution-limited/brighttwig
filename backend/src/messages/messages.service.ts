import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import type { Role } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  private async childWithParties(childId: string) {
    const child = await this.prisma.child.findUnique({
      where: { id: childId },
      include: { parent: true, classroom: { include: { teacher: true } } },
    })
    if (!child) throw new NotFoundException('Child not found.')
    return child
  }

  /** Never reveals whether a child exists to someone who isn't a party to it. */
  private assertAccess(
    child: { parentId: string | null; classroom: { teacherId: string | null } | null },
    userId: string,
    role: Role,
  ) {
    const ok =
      (role === 'PARENT' && child.parentId === userId) ||
      ((role === 'TEACHER' || role === 'TUTOR') && child.classroom?.teacherId === userId)
    if (!ok) throw new NotFoundException('Child not found.')
  }

  async thread(userId: string, role: Role, childId: string) {
    const child = await this.childWithParties(childId)
    this.assertAccess(child, userId, role)

    // A thread needs both a classroom (for the teacher) and a claimed parent — a school-enrolled
    // child with no parent yet, or one not in a classroom, has nobody on the other end to message.
    const otherPartyName = role === 'PARENT' ? (child.classroom?.teacher?.parentName ?? null) : (child.parent?.parentName ?? null)
    if (!otherPartyName) {
      return { linked: false as const, childName: child.name, otherPartyName: null, messages: [] }
    }

    const messages = await this.prisma.message.findMany({ where: { childId }, orderBy: { createdAt: 'asc' } })
    await this.prisma.message.updateMany({
      where: { childId, senderId: { not: userId }, readAt: null },
      data: { readAt: new Date() },
    })

    return {
      linked: true as const,
      childName: child.name,
      otherPartyName,
      messages: messages.map((m) => ({ id: m.id, text: m.body, fromMe: m.senderId === userId, createdAt: m.createdAt.toISOString() })),
    }
  }

  async send(userId: string, role: Role, childId: string, text: string) {
    const child = await this.childWithParties(childId)
    this.assertAccess(child, userId, role)
    const hasOtherParty = role === 'PARENT' ? !!child.classroom?.teacher : !!child.parent
    if (!hasOtherParty) throw new ForbiddenException('There’s no one to message for this child yet.')

    const message = await this.prisma.message.create({ data: { childId, senderId: userId, body: text } })
    return { id: message.id, text: message.body, fromMe: true, createdAt: message.createdAt.toISOString() }
  }

  async unreadCount(userId: string, role: Role): Promise<number> {
    if (role === 'PARENT') {
      const children = await this.prisma.child.findMany({ where: { parentId: userId }, select: { id: true } })
      if (!children.length) return 0
      return this.prisma.message.count({
        where: { childId: { in: children.map((c) => c.id) }, senderId: { not: userId }, readAt: null },
      })
    }
    const classroom = await this.prisma.classroom.findUnique({
      where: { teacherId: userId },
      include: { children: { select: { id: true } } },
    })
    if (!classroom?.children.length) return 0
    return this.prisma.message.count({
      where: { childId: { in: classroom.children.map((c) => c.id) }, senderId: { not: userId }, readAt: null },
    })
  }
}
