import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { hashPassword, verifyPassword } from '../common/crypto'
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

  /** Links a parent to a child a school already enrolled, by the family code the school handed out. */
  async claim(parentId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase()
    const child = await this.prisma.child.findUnique({ where: { familyCode: code } })
    if (!child || child.parentId) throw new NotFoundException('That code doesn’t match a child waiting to be claimed.')

    const count = await this.prisma.child.count({ where: { parentId } })
    if (count >= MAX_CHILDREN) throw new ConflictException(`You can add up to ${MAX_CHILDREN} children.`)

    return this.prisma.child.update({
      where: { id: child.id },
      // Clear the code so it can't be reused, e.g. if it leaked before being claimed.
      data: { parentId, claimedAt: new Date(), familyCode: null },
    })
  }

  /** Verifies the child belongs to this parent; throws if not (never reveals whether the id exists for someone else). */
  async assertOwned(parentId: string, childId: string) {
    const child = await this.prisma.child.findUnique({ where: { id: childId } })
    if (!child || child.parentId !== parentId) throw new NotFoundException('Child not found.')
    return child
  }

  async setPin(parentId: string, childId: string, pin: string) {
    const child = await this.assertOwned(parentId, childId)
    const pinHash = await hashPassword(pin)
    await this.prisma.child.update({ where: { id: child.id }, data: { pinHash, pinSetAt: new Date() } })
  }

  async verifyPin(parentId: string, childId: string, pin: string): Promise<boolean> {
    const child = await this.assertOwned(parentId, childId)
    if (!child.pinHash) return false
    return verifyPassword(pin, child.pinHash)
  }
}
