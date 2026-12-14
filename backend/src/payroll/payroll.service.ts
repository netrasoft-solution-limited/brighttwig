import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class PayrollService {
  constructor(private readonly prisma: PrismaService) {}

  private shape(p: { id: string; periodStart: Date; periodEnd: Date; grossKobo: number; deductionsKobo: number; note: string | null; paidAt: Date }) {
    return {
      id: p.id,
      periodStart: p.periodStart.toISOString(),
      periodEnd: p.periodEnd.toISOString(),
      grossKobo: p.grossKobo,
      deductionsKobo: p.deductionsKobo,
      netKobo: p.grossKobo - p.deductionsKobo,
      note: p.note,
      paidAt: p.paidAt.toISOString(),
    }
  }

  /** Throws unless this teacher is assigned to a classroom at this school — the only link a teacher has to a school today. */
  private async assertTeacherInSchool(schoolId: string, teacherId: string) {
    const classroom = await this.prisma.classroom.findFirst({ where: { teacherId, schoolId } })
    if (!classroom) throw new NotFoundException('Staff member not found.')
  }

  async record(
    schoolId: string,
    teacherId: string,
    periodStartRaw: string,
    periodEndRaw: string,
    grossKobo: number,
    deductionsKobo: number,
    note: string | undefined,
    paidAtRaw: string,
  ) {
    await this.assertTeacherInSchool(schoolId, teacherId)

    const periodStart = new Date(periodStartRaw)
    const periodEnd = new Date(periodEndRaw)
    const paidAt = new Date(paidAtRaw)
    if (Number.isNaN(periodStart.getTime()) || Number.isNaN(periodEnd.getTime()) || Number.isNaN(paidAt.getTime())) {
      throw new ConflictException('Those dates aren’t valid.')
    }
    if (periodEnd < periodStart) throw new ConflictException('The period’s end date must be on or after its start date.')
    if (deductionsKobo < 0 || grossKobo < 0) throw new ConflictException('Amounts can’t be negative.')
    if (deductionsKobo > grossKobo) throw new ConflictException('Deductions can’t exceed the gross amount.')

    await this.prisma.payslip.create({
      data: { teacherId, periodStart, periodEnd, grossKobo, deductionsKobo, note, paidAt },
    })
    return this.listForSchool(schoolId)
  }

  /** For the school admin: every payslip recorded for staff at this school, most recent first. */
  async listForSchool(schoolId: string) {
    const classrooms = await this.prisma.classroom.findMany({
      where: { schoolId, teacherId: { not: null } },
      select: { teacherId: true },
    })
    const teacherIds = classrooms.map((c) => c.teacherId!).filter(Boolean)
    if (teacherIds.length === 0) return []
    const payslips = await this.prisma.payslip.findMany({
      where: { teacherId: { in: teacherIds } },
      include: { teacher: { select: { parentName: true } } },
      orderBy: { paidAt: 'desc' },
    })
    return payslips.map((p) => ({ ...this.shape(p), teacherId: p.teacherId, teacherName: p.teacher.parentName }))
  }

  /** For the teacher/tutor themselves: their own payslip history. */
  async listForTeacher(teacherId: string) {
    const payslips = await this.prisma.payslip.findMany({ where: { teacherId }, orderBy: { paidAt: 'desc' } })
    return payslips.map((p) => this.shape(p))
  }
}
