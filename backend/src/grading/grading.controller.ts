import { Body, Controller, ForbiddenException, Get, Module, Param, Post, Res, UseGuards } from '@nestjs/common'
import { ArrayMaxSize, IsArray, IsInt, IsISO8601, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator'
import { Type } from 'class-transformer'
import type { Response } from 'express'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { ChildrenModule } from '../children/children.controller'
import type { AuthUser } from '../auth/session.service'
import { GradingService } from './grading.service'
import { streamReportCardPdf } from './report-card-pdf'

class ChildIdParam {
  @IsUUID()
  childId!: string
}

class AssessmentIdParam {
  @IsUUID()
  id!: string
}

class CreateAssessmentBody {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  title!: string

  @IsString()
  @MinLength(1)
  @MaxLength(60)
  subject!: string

  @IsInt()
  @Min(1)
  @Max(1000)
  maxScore!: number

  @IsISO8601()
  date!: string
}

class GradeEntry {
  @IsUUID()
  childId!: string

  @IsInt()
  @Min(0)
  @Max(1000)
  score!: number

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string
}

class RecordGradesBody {
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => GradeEntry)
  entries!: GradeEntry[]
}

function requireTeacher(user: AuthUser) {
  if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can do this.')
}

@Controller('classroom/assessments')
@UseGuards(AuthGuard)
export class AssessmentsController {
  constructor(private readonly grading: GradingService) {}

  @Post()
  create(@Body() body: CreateAssessmentBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.grading.createAssessment(user.id, body.title.trim(), body.subject.trim(), body.maxScore, body.date)
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.grading.listAssessments(user.id)
  }

  @Get(':id/grades')
  grades(@Param() params: AssessmentIdParam, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.grading.gradesFor(user.id, params.id)
  }

  @Post(':id/grades')
  recordGrades(@Param() params: AssessmentIdParam, @Body() body: RecordGradesBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.grading.recordGrades(user.id, params.id, body.entries)
  }
}

@Controller('children/:childId/report-card')
@UseGuards(AuthGuard)
export class ReportCardController {
  constructor(private readonly grading: GradingService) {}

  @Get()
  get(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can view a report card.')
    return this.grading.reportCardFor(user.id, params.childId)
  }

  @Get('pdf')
  async pdf(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser, @Res() res: Response) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can view a report card.')
    const data = await this.grading.reportCardFor(user.id, params.childId)
    streamReportCardPdf(res, data)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [AssessmentsController, ReportCardController],
  providers: [GradingService],
})
export class GradingModule {}
