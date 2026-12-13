import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

/** Matches the sign-up screen's "you can add up to 3 children later". */
export const MAX_CHILDREN = 3

@Injectable()
export class ChildrenService {
  constructor(private readonly prisma: PrismaService) {}

  listFor(parentId: string) {
    return this.prisma.child.findMany({ where: { parentId }, orderBy: { createdAt: 'asc' } })
  }

  async create(parentId: string, name: string, classLevel: number) {
    const count = await this.prisma.child.count({ where: { parentId } })
    if (count >= MAX_CHILDREN) throw new ConflictException(`You can add up to ${MAX_CHILDREN} children.`)
    return this.prisma.child.create({ data: { parentId, name, class: classLevel } })
  }

  /** Verifies the child belongs to this parent; throws if not (never reveals whether the id exists for someone else). */
  async assertOwned(parentId: string, childId: string) {
    const child = await this.prisma.child.findUnique({ where: { id: childId } })
    if (!child || child.parentId !== parentId) throw new NotFoundException('Child not found.')
    return child
  }
}
