import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { ChildrenService } from '../children/children.service'
import { PrismaService } from '../prisma/prisma.service'

const LOAN_DAYS = 14

function shapeBook(book: { id: string; title: string; author: string | null; copies: number; createdAt: Date }, outCount: number) {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    copies: book.copies,
    available: book.copies - outCount,
  }
}

@Injectable()
export class LibraryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly children: ChildrenService,
  ) {}

  private async classroomFor(teacherId: string) {
    const classroom = await this.prisma.classroom.findUnique({ where: { teacherId } })
    if (!classroom) throw new NotFoundException('No classroom set up yet.')
    return classroom
  }

  /** Throws unless this book belongs to this teacher's classroom. */
  private async assertOwnedBook(teacherId: string, bookId: string) {
    const classroom = await this.classroomFor(teacherId)
    const book = await this.prisma.book.findUnique({ where: { id: bookId } })
    if (!book || book.classroomId !== classroom.id) throw new NotFoundException('Book not found.')
    return book
  }

  async addBook(teacherId: string, title: string, author: string | undefined, copies: number) {
    const classroom = await this.classroomFor(teacherId)
    await this.prisma.book.create({ data: { classroomId: classroom.id, title, author, copies } })
    return this.listBooks(teacherId)
  }

  async listBooks(teacherId: string) {
    const classroom = await this.classroomFor(teacherId)
    const books = await this.prisma.book.findMany({
      where: { classroomId: classroom.id },
      include: { loans: { where: { returnedAt: null }, include: { child: { select: { id: true, name: true } } } } },
      orderBy: { title: 'asc' },
    })
    return books.map((b) => ({
      ...shapeBook(b, b.loans.length),
      loans: b.loans.map((l) => ({ id: l.id, childId: l.child.id, childName: l.child.name, borrowedAt: l.borrowedAt.toISOString(), dueAt: l.dueAt.toISOString() })),
    }))
  }

  async issueLoan(teacherId: string, bookId: string, childId: string) {
    const book = await this.assertOwnedBook(teacherId, bookId)
    const classroom = await this.classroomFor(teacherId)
    const child = await this.prisma.child.findUnique({ where: { id: childId } })
    if (!child || child.classroomId !== classroom.id) throw new NotFoundException('Child not found in this classroom.')

    const outCount = await this.prisma.bookLoan.count({ where: { bookId, returnedAt: null } })
    if (outCount >= book.copies) throw new ConflictException('No copies of this book are available right now.')

    const alreadyOut = await this.prisma.bookLoan.findFirst({ where: { bookId, childId, returnedAt: null } })
    if (alreadyOut) throw new ConflictException(`${child.name} already has this book out.`)

    const dueAt = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60_000)
    await this.prisma.bookLoan.create({ data: { bookId, childId, dueAt } })
    return this.listBooks(teacherId)
  }

  async returnLoan(teacherId: string, loanId: string) {
    const classroom = await this.classroomFor(teacherId)
    const loan = await this.prisma.bookLoan.findUnique({ where: { id: loanId }, include: { book: true } })
    if (!loan || loan.book.classroomId !== classroom.id) throw new NotFoundException('Loan not found.')
    if (loan.returnedAt) throw new ConflictException('That book was already returned.')

    await this.prisma.bookLoan.update({ where: { id: loanId }, data: { returnedAt: new Date() } })
    return this.listBooks(teacherId)
  }

  /** For a parent: their child's current and past loans, oldest-out-first for what's still outstanding. */
  async loansForChild(parentUserId: string, childId: string) {
    await this.children.assertOwned(parentUserId, childId)
    const loans = await this.prisma.bookLoan.findMany({
      where: { childId },
      include: { book: { select: { title: true, author: true } } },
      orderBy: [{ returnedAt: 'asc' }, { borrowedAt: 'desc' }],
    })
    return loans.map((l) => ({
      id: l.id,
      title: l.book.title,
      author: l.book.author,
      borrowedAt: l.borrowedAt.toISOString(),
      dueAt: l.dueAt.toISOString(),
      returnedAt: l.returnedAt?.toISOString() ?? null,
    }))
  }
}
