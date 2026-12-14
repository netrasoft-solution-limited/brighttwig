import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { ChildrenService } from '../children/children.service'
import { classroomCode } from '../common/crypto'
import { utcMidnight } from '../common/dates'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class ClassroomService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
  ) {}

  async createForTeacher(teacherId: string, name: string, classLevel: number) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.classroom.create({
          data: { teacherId, name, classLevel, code: classroomCode() },
        })
      } catch (err) {
        const isCodeClash = err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
        if (!isCodeClash) throw err
      }
    }
    throw new Error('Could not generate a unique classroom code after 5 attempts.')
  }

  /** A school creates this one, with no teacher assigned yet — see SchoolsService.inviteTeacher. */
  async createForSchool(schoolId: string, name: string, classLevel: number) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.classroom.create({
          data: { schoolId, name, classLevel, code: classroomCode() },
        })
      } catch (err) {
        const isCodeClash = err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002'
        if (!isCodeClash) throw err
      }
    }
    throw new Error('Could not generate a unique classroom code after 5 attempts.')
  }

  /** Links a parent's chosen child to a classroom by its join code. */
  async join(parentUserId: string, childId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase()
    const classroom = await this.prisma.classroom.findUnique({ where: { code } })
    if (!classroom) throw new NotFoundException('That code doesn’t match a classroom. Check it and try again.')

    const child = await this.children.assertOwned(parentUserId, childId)
    if (child.class !== classroom.classLevel) {
      throw new ConflictException(
        `This classroom is for Class ${classroom.classLevel}; ${child.name} is in Class ${child.class}.`,
      )
    }

    await this.prisma.child.update({ where: { id: child.id }, data: { classroomId: classroom.id } })
    return { classroomName: classroom.name }
  }

  /** For a parent with no tutor yet: every BrightTwig tutor's own cohort (never a school's) at a class level,
   * least-enrolled first, so a parent picking one naturally spreads across tutors rather than piling onto one. */
  async listTutors(classLevel: number) {
    const classrooms = await this.prisma.classroom.findMany({
      where: { classLevel, schoolId: null, teacherId: { not: null } },
      include: { teacher: { select: { parentName: true, title: true, bio: true } }, children: { select: { id: true } } },
    })
    return classrooms
      .filter((c) => c.teacher)
      .map((c) => ({
        classroomId: c.id,
        tutorName: c.teacher!.parentName,
        title: c.teacher!.title,
        bio: c.teacher!.bio,
        enrolledCount: c.children.length,
      }))
      .sort((a, b) => a.enrolledCount - b.enrolledCount)
  }

  /** Links a parent's chosen child straight to a tutor's cohort by id — never a school's, which stays code-only. */
  async joinTutorClassroom(parentUserId: string, childId: string, classroomId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { id: classroomId } })
    if (!classroom || classroom.schoolId !== null) throw new NotFoundException('That tutor cohort isn’t available.')

    const child = await this.children.assertOwned(parentUserId, childId)
    if (child.class !== classroom.classLevel) {
      throw new ConflictException(
        `This tutor teaches Class ${classroom.classLevel}; ${child.name} is in Class ${child.class}.`,
      )
    }

    await this.prisma.child.update({ where: { id: child.id }, data: { classroomId: classroom.id } })
    return { classroomName: classroom.name }
  }

  async rosterFor(teacherId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { teacherId } })
    if (!classroom) throw new NotFoundException('No classroom set up yet.')

    const [children, lessonsTotal] = await Promise.all([
      this.prisma.child.findMany({
        where: { classroomId: classroom.id },
        include: { completions: true },
        orderBy: { name: 'asc' },
      }),
      this.prisma.lesson.count({ where: { class: classroom.classLevel } }),
    ])

    const weekStart = utcMidnight(6)

    const roster = children.map((c) => ({
      id: c.id,
      name: c.name,
      avatarUrl: c.avatarUrl,
      streak: c.streak,
      lessonsMastered: c.completions.filter((x) => x.mastered).length,
      lessonsTotal,
      // No completion in the last 7 days: a teacher-facing signal to check in.
      needsSupport: !c.completions.some((x) => x.completedAt >= weekStart),
    }))

    return {
      name: classroom.name,
      classLevel: classroom.classLevel,
      code: classroom.code,
      coverPhotoUrl: classroom.coverPhotoUrl,
      roster,
    }
  }
}
