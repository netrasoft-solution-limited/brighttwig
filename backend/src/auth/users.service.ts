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

    const child = await this.prisma.child.findFirst({
      where: { parentId: userId },
      orderBy: { createdAt: 'asc' },
    })
    return {
      role: 'parent' as const,
      parentName: user.parentName,
      email: user.email,
      child: child
        ? { name: child.name, class: child.class, streak: child.streak, avatarUrl: child.avatarUrl }
        : null,
    }
  }
}
