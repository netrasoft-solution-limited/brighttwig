import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { PaystackService } from '../payments/paystack.service'

export type LineItemInput = { description: string; quantity: number; unitAmountKobo: number }

function totalFor(items: { quantity: number; unitAmountKobo: number }[]): number {
  return items.reduce((sum, i) => sum + i.quantity * i.unitAmountKobo, 0)
}

@Injectable()
export class FinanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly paystack: PaystackService,
  ) {}

  private shape(invoice: { id: string; title: string; status: string; createdAt: Date; paidAt: Date | null; items: { id: string; description: string; quantity: number; unitAmountKobo: number }[] }) {
    return {
      id: invoice.id,
      title: invoice.title,
      status: invoice.status,
      createdAt: invoice.createdAt.toISOString(),
      paidAt: invoice.paidAt?.toISOString() ?? null,
      totalKobo: totalFor(invoice.items),
      items: invoice.items.map((i) => ({ id: i.id, description: i.description, quantity: i.quantity, unitAmountKobo: i.unitAmountKobo })),
    }
  }

  /** For the ops screen: create an ad-hoc invoice for a school (e.g. a materials fee), outside the recurring subscription. */
  async createInvoice(schoolId: string, title: string, items: LineItemInput[]) {
    await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId } })
    if (items.length === 0) throw new ConflictException('An invoice needs at least one line item.')
    const invoice = await this.prisma.invoice.create({
      data: { schoolId, title, items: { create: items } },
      include: { items: true },
    })
    return this.shape(invoice)
  }

  async listForSchool(schoolId: string) {
    const invoices = await this.prisma.invoice.findMany({
      where: { schoolId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    })
    return invoices.map((i) => this.shape(i))
  }

  private async assertOwnedInvoice(schoolId: string, invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId }, include: { items: true } })
    if (!invoice || invoice.schoolId !== schoolId) throw new NotFoundException('Invoice not found.')
    return invoice
  }

  async detail(schoolId: string, invoiceId: string) {
    return this.shape(await this.assertOwnedInvoice(schoolId, invoiceId))
  }

  async schoolNameFor(schoolId: string): Promise<string> {
    const school = await this.prisma.school.findUniqueOrThrow({ where: { id: schoolId }, select: { name: true } })
    return school.name
  }

  /** For the school admin: pay an unpaid invoice through Paystack. */
  async checkout(schoolId: string, invoiceId: string, contactEmail: string) {
    const invoice = await this.assertOwnedInvoice(schoolId, invoiceId)
    if (invoice.status !== 'UNPAID') throw new ConflictException('This invoice isn’t awaiting payment.')
    const amountKobo = totalFor(invoice.items)
    return this.paystack.initializeForInvoice(schoolId, invoiceId, contactEmail, amountKobo)
  }

  /** For the ops screen: void an invoice created by mistake. Refuses once it's been paid — issue a refund on the payment instead. */
  async voidInvoice(schoolId: string, invoiceId: string) {
    const invoice = await this.assertOwnedInvoice(schoolId, invoiceId)
    if (invoice.status === 'PAID') throw new ConflictException('A paid invoice can’t be voided — refund the payment instead.')
    await this.prisma.invoice.update({ where: { id: invoiceId }, data: { status: 'VOID' } })
    return this.detail(schoolId, invoiceId)
  }

  /** For the ops screen: every school's invoices, across all schools, most recent first. */
  async listAllForOps() {
    const invoices = await this.prisma.invoice.findMany({
      include: { items: true, school: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return invoices.map((i) => ({ ...this.shape(i), schoolName: i.school.name, schoolId: i.schoolId }))
  }
}
