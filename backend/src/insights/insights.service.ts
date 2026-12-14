import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class InsightsService {
  constructor(private readonly prisma: PrismaService) {}

  async forSchool(schoolId: string) {
    const classrooms = await this.prisma.classroom.findMany({
      where: { schoolId },
      include: { children: { select: { id: true } } },
    })
    const classroomIds = classrooms.map((c) => c.id)
    const teacherIds = classrooms.map((c) => c.teacherId).filter((id): id is string => Boolean(id))
    const enrolledChildren = classrooms.reduce((sum, c) => sum + c.children.length, 0)

    const [attendance, overdueLoans, grades, payments, payslips] = await Promise.all([
      this.prisma.attendanceRecord.groupBy({ by: ['status'], where: { classroomId: { in: classroomIds } }, _count: { _all: true } }),
      this.prisma.bookLoan.count({ where: { book: { classroomId: { in: classroomIds } }, returnedAt: null, dueAt: { lt: new Date() } } }),
      this.prisma.grade.findMany({ where: { assessment: { classroomId: { in: classroomIds } } }, select: { score: true, assessment: { select: { maxScore: true } } } }),
      this.prisma.payment.findMany({ where: { schoolId, status: 'SUCCESS' }, select: { amountKobo: true, refundedAmountKobo: true } }),
      this.prisma.payslip.findMany({ where: { teacherId: { in: teacherIds } }, select: { grossKobo: true } }),
    ])

    const presentCount = attendance.find((a) => a.status === 'PRESENT')?._count._all ?? 0
    const absentCount = attendance.find((a) => a.status === 'ABSENT')?._count._all ?? 0
    const lateCount = attendance.find((a) => a.status === 'LATE')?._count._all ?? 0
    const totalMarked = presentCount + absentCount + lateCount

    const gradePercents = grades.filter((g) => g.assessment.maxScore > 0).map((g) => (g.score / g.assessment.maxScore) * 100)

    return {
      classroomCount: classrooms.length,
      enrolledChildren,
      attendanceRate: totalMarked ? Math.round((presentCount / totalMarked) * 100) : null,
      overdueLoans,
      averageGrade: gradePercents.length ? Math.round(gradePercents.reduce((a, b) => a + b, 0) / gradePercents.length) : null,
      totalRevenueKobo: payments.reduce((sum, p) => sum + (p.amountKobo - (p.refundedAmountKobo ?? 0)), 0),
      totalPayrollKobo: payslips.reduce((sum, p) => sum + p.grossKobo, 0),
    }
  }
}
