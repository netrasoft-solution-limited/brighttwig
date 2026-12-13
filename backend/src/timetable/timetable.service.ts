import { Injectable, NotFoundException } from '@nestjs/common'
import { ChildrenService } from '../children/children.service'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class TimetableService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
  ) {}

  private async classroomFor(teacherId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { teacherId } })
    if (!classroom) throw new NotFoundException('No classroom set up yet.')
    return classroom
  }

  private slotsFor(classroomId: string) {
    return this.prisma.timetableSlot.findMany({
      where: { classroomId },
      orderBy: [{ dayOfWeek: 'asc' }, { startMinute: 'asc' }],
    })
  }

  async listForTeacher(teacherId: string) {
    const classroom = await this.classroomFor(teacherId)
    return this.slotsFor(classroom.id)
  }

  async create(
    teacherId: string,
    input: { dayOfWeek: number; startMinute: number; endMinute: number; subject?: string; room?: string },
  ) {
    const classroom = await this.classroomFor(teacherId)
    return this.prisma.timetableSlot.create({ data: { classroomId: classroom.id, ...input } })
  }

  async update(
    teacherId: string,
    slotId: string,
    input: { dayOfWeek: number; startMinute: number; endMinute: number; subject?: string; room?: string },
  ) {
    const classroom = await this.classroomFor(teacherId)
    const slot = await this.prisma.timetableSlot.findUnique({ where: { id: slotId } })
    if (!slot || slot.classroomId !== classroom.id) throw new NotFoundException('Timetable slot not found.')
    return this.prisma.timetableSlot.update({ where: { id: slotId }, data: input })
  }

  async remove(teacherId: string, slotId: string) {
    const classroom = await this.classroomFor(teacherId)
    const slot = await this.prisma.timetableSlot.findUnique({ where: { id: slotId } })
    if (!slot || slot.classroomId !== classroom.id) throw new NotFoundException('Timetable slot not found.')
    await this.prisma.timetableSlot.delete({ where: { id: slotId } })
    return { deleted: true }
  }

  /** For a parent: their child's classroom timetable, or an empty/unlinked result. */
  async forChild(userId: string, childId: string) {
    const child = await this.children.assertOwned(userId, childId)
    if (!child.classroomId) return { linked: false as const, classroomName: null, slots: [] }
    const classroom = await this.prisma.classroom.findUnique({ where: { id: child.classroomId } })
    if (!classroom) return { linked: false as const, classroomName: null, slots: [] }
    return { linked: true as const, classroomName: classroom.name, slots: await this.slotsFor(classroom.id) }
  }

  /** For a school admin: read-only view of one of their own classrooms' timetable. */
  async forClassroom(schoolId: string, classroomId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { id: classroomId } })
    if (!classroom || classroom.schoolId !== schoolId) throw new NotFoundException('Classroom not found.')
    return this.slotsFor(classroomId)
  }
}
