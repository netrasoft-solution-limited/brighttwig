import { Body, Controller, ForbiddenException, Get, Module, Param, Post, UseGuards } from '@nestjs/common'
import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { ChildrenModule } from '../children/children.controller'
import type { AuthUser } from '../auth/session.service'
import { LibraryService } from './library.service'

class AddBookBody {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string

  @IsOptional()
  @IsString()
  @MaxLength(200)
  author?: string

  @IsInt()
  @Min(1)
  @Max(100)
  copies!: number
}

class IssueLoanBody {
  @IsUUID()
  bookId!: string

  @IsUUID()
  childId!: string
}

class LoanIdParam {
  @IsUUID()
  id!: string
}

class ChildIdParam {
  @IsUUID()
  childId!: string
}

function requireTeacher(user: AuthUser) {
  if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can do this.')
}

@Controller('classroom/library')
@UseGuards(AuthGuard)
export class LibraryController {
  constructor(private readonly library: LibraryService) {}

  @Get('books')
  list(@CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.library.listBooks(user.id)
  }

  @Post('books')
  addBook(@Body() body: AddBookBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.library.addBook(user.id, body.title.trim(), body.author?.trim(), body.copies)
  }

  @Post('loans')
  issueLoan(@Body() body: IssueLoanBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.library.issueLoan(user.id, body.bookId, body.childId)
  }

  @Post('loans/:id/return')
  returnLoan(@Param() params: LoanIdParam, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.library.returnLoan(user.id, params.id)
  }
}

@Controller('children/:childId/library')
@UseGuards(AuthGuard)
export class ChildLibraryController {
  constructor(private readonly library: LibraryService) {}

  @Get()
  get(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can view this.')
    return this.library.loansForChild(user.id, params.childId)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [LibraryController, ChildLibraryController],
  providers: [LibraryService],
})
export class LibraryModule {}
