import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { ChildrenService } from '../children/children.service'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class GradingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
  ) {}

  private async classroomFor(teacherId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { teacherId } })
    if (!classroom) throw new NotFoundException('No classroom set up yet.')
    return classroom
  }

  async createAssessment(teacherId: string, title: string, subject: string, maxScore: number, rawDate: string) {
    const classroom = await this.classroomFor(teacherId)
    const date = new Date(rawDate)
    if (Number.isNaN(date.getTime())) throw new ConflictException('That date isn’t valid.')
    return this.prisma.assessment.create({ data: { classroomId: classroom.id, title, subject, maxScore, date } })
  }

  async listAssessments(teacherId: string) {
    const classroom = await this.classroomFor(teacherId)
    const assessments = await this.prisma.assessment.findMany({
      where: { classroomId: classroom.id },
      include: { _count: { select: { grades: true } } },
      orderBy: { date: 'desc' },
    })
    return assessments.map((a) => ({
      id: a.id,
      title: a.title,
      subject: a.subject,
      maxScore: a.maxScore,
      date: a.date.toISOString(),
      gradedCount: a._count.grades,
    }))
  }

  private async assertOwnedAssessment(teacherId: string, assessmentId: string) {
    const classroom = await this.classroomFor(teacherId)
    const assessment = await this.prisma.assessment.findUnique({ where: { id: assessmentId } })
    if (!assessment || assessment.classroomId !== classroom.id) throw new NotFoundException('Assessment not found.')
    return assessment
  }

  async gradesFor(teacherId: string, assessmentId: string) {
    const assessment = await this.assertOwnedAssessment(teacherId, assessmentId)
    const [children, grades] = await Promise.all([
      this.prisma.child.findMany({ where: { classroomId: assessment.classroomId }, orderBy: { name: 'asc' } }),
      this.prisma.grade.findMany({ where: { assessmentId } }),
    ])
    const byChild = new Map(grades.map((g) => [g.childId, g]))
    return children.map((c) => ({
      id: c.id,
      name: c.name,
      avatarUrl: c.avatarUrl,
      score: byChild.get(c.id)?.score ?? null,
      comment: byChild.get(c.id)?.comment ?? null,
    }))
  }

  async recordGrades(
    teacherId: string,
    assessmentId: string,
    entries: { childId: string; score: number; comment?: string }[],
  ) {
    const assessment = await this.assertOwnedAssessment(teacherId, assessmentId)

    const classroomChildren = await this.prisma.child.findMany({
      where: { classroomId: assessment.classroomId, id: { in: entries.map((e) => e.childId) } },
      select: { id: true },
    })
    const validIds = new Set(classroomChildren.map((c) => c.id))

    for (const entry of entries) {
      if (!validIds.has(entry.childId)) continue // not in this classroom — silently skip rather than fail the whole batch
      const score = Math.max(0, Math.min(entry.score, assessment.maxScore))
      await this.prisma.grade.upsert({
        where: { assessmentId_childId: { assessmentId, childId: entry.childId } },
        create: { assessmentId, childId: entry.childId, score, comment: entry.comment },
        update: { score, comment: entry.comment, gradedAt: new Date() },
      })
    }

    return this.gradesFor(teacherId, assessmentId)
  }

  /** For a parent: every grade recorded for their child, grouped by subject. */
  async reportCardFor(userId: string, childId: string) {
    const child = await this.children.assertOwned(userId, childId)
    const classroom = child.classroomId ? await this.prisma.classroom.findUnique({ where: { id: child.classroomId } }) : null
    const grades = await this.prisma.grade.findMany({
      where: { childId: child.id },
      include: { assessment: true },
      orderBy: { assessment: { date: 'asc' } },
    })

    const bySubject = new Map<string, { totalScore: number; totalMax: number; count: number }>()
    for (const g of grades) {
      const bucket = bySubject.get(g.assessment.subject) ?? { totalScore: 0, totalMax: 0, count: 0 }
      bucket.totalScore += g.score
      bucket.totalMax += g.assessment.maxScore
      bucket.count += 1
      bySubject.set(g.assessment.subject, bucket)
    }

    const subjects = [...bySubject.entries()].map(([subject, b]) => ({
      subject,
      assessmentCount: b.count,
      averagePercent: Math.round((b.totalScore / b.totalMax) * 100),
    }))

    const totalScore = grades.reduce((sum, g) => sum + g.score, 0)
    const totalMax = grades.reduce((sum, g) => sum + g.assessment.maxScore, 0)

    return {
      childName: child.name,
      classroomName: classroom?.name ?? null,
      overallPercent: totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : null,
      subjects,
      assessments: grades.map((g) => ({
        id: g.assessment.id,
        title: g.assessment.title,
        subject: g.assessment.subject,
        date: g.assessment.date.toISOString(),
        score: g.score,
        maxScore: g.assessment.maxScore,
        comment: g.comment,
      })),
    }
  }
}
