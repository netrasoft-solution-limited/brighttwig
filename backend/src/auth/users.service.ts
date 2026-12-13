import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async accountFor(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })

    if (user.role === 'TEACHER') {
      const classroom = await this.prisma.classroom.findUnique({ where: { teacherId: userId } })
      return {
        role: 'teacher' as const,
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
      children: children.map((c) => ({ id: c.id, name: c.name, class: c.class, streak: c.streak, avatarUrl: c.avatarUrl })),
    }
  }
}
