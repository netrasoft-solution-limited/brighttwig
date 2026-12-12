import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

const dayKey = (d: Date) => d.toISOString().slice(0, 10)

@Injectable()
export class LessonsService {
  constructor(private readonly prisma: PrismaService) {}

  private async myChild(userId: string) {
    const child = await this.prisma.child.findFirst({
      where: { parentId: userId },
      orderBy: { createdAt: 'asc' },
    })
    if (!child) throw new NotFoundException('No child on this account yet.')
    return child
  }

  async listForChild(userId: string) {
    const child = await this.myChild(userId)
    const lessons = await this.prisma.lesson.findMany({
      where: { class: child.class },
      orderBy: { order: 'asc' },
      include: { completions: { where: { childId: child.id } } },
    })
    return lessons.map((l) => ({
      id: l.id,
      subject: l.subject,
      title: l.title,
      minutes: l.minutes,
      prompt: l.prompt,
      hint: l.hint,
      completed: l.completions.length > 0,
      mastered: l.completions[0]?.mastered ?? false,
      completedAt: l.completions[0]?.completedAt.toISOString() ?? null,
    }))
  }

  async complete(userId: string, lessonId: string, mastered: boolean) {
    const child = await this.myChild(userId)
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } })
    if (!lesson || lesson.class !== child.class) throw new NotFoundException('Lesson not found.')

    await this.prisma.lessonCompletion.upsert({
      where: { childId_lessonId: { childId: child.id, lessonId } },
      create: { childId: child.id, lessonId, mastered },
      update: { mastered, completedAt: new Date() },
    })

    const streak = await this.computeStreak(child.id)
    await this.prisma.child.update({ where: { id: child.id }, data: { streak } })
    return { streak }
  }

  async weeklyReport(userId: string) {
    const child = await this.myChild(userId)
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - 6)
    weekStart.setHours(0, 0, 0, 0)

    const [weekCompletions, allCompletions] = await Promise.all([
      this.prisma.lessonCompletion.findMany({
        where: { childId: child.id, completedAt: { gte: weekStart } },
        include: { lesson: true },
        orderBy: { completedAt: 'desc' },
      }),
      this.prisma.lessonCompletion.findMany({ where: { childId: child.id }, select: { lessonId: true } }),
    ])

    const totalMinutes = weekCompletions.reduce((sum, c) => sum + c.lesson.minutes, 0)
    const allCompletedIds = allCompletions.map((c) => c.lessonId)

    const notMasteredThisWeek = weekCompletions
      .filter((c) => !c.mastered)
      .map((c) => ({ id: c.lesson.id, title: c.lesson.title, subject: c.lesson.subject }))

    const nextUp = await this.prisma.lesson.findMany({
      where: { class: child.class, id: { notIn: allCompletedIds } },
      orderBy: { order: 'asc' },
      take: 3,
    })

    const toReview = [...notMasteredThisWeek, ...nextUp.map((l) => ({ id: l.id, title: l.title, subject: l.subject }))].slice(0, 3)

    return {
      weekStart: weekStart.toISOString(),
      streak: await this.computeStreak(child.id),
      totalMinutes,
      completed: weekCompletions.map((c) => ({
        id: c.lesson.id,
        title: c.lesson.title,
        subject: c.lesson.subject,
        minutes: c.lesson.minutes,
        mastered: c.mastered,
        completedAt: c.completedAt.toISOString(),
      })),
      toReview,
    }
  }

  /** Consecutive calendar days, counting back from today, with at least one completion. */
  private async computeStreak(childId: string): Promise<number> {
    const completions = await this.prisma.lessonCompletion.findMany({
      where: { childId },
      select: { completedAt: true },
    })
    const days = new Set(completions.map((c) => dayKey(c.completedAt)))
    let streak = 0
    const cursor = new Date()
    cursor.setHours(0, 0, 0, 0)
    while (days.has(dayKey(cursor))) {
      streak += 1
      cursor.setDate(cursor.getDate() - 1)
    }
    return streak
  }
}
