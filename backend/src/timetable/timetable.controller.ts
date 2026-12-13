import { Body, Controller, ForbiddenException, Get, Module, Param, Post, Patch, Delete, UseGuards } from '@nestjs/common'
import { IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import { ChildrenModule } from '../children/children.controller'
import type { AuthUser } from '../auth/session.service'
import { TimetableService } from './timetable.service'

class ChildIdParam {
  @IsUUID()
  childId!: string
}

class SlotIdParam {
  @IsUUID()
  id!: string
}

class SlotBody {
  @IsIn([0, 1, 2, 3, 4, 5, 6])
  dayOfWeek!: number

  @IsInt()
  @Min(0)
  @Max(1439)
  startMinute!: number

  @IsInt()
  @Min(0)
  @Max(1439)
  endMinute!: number

  @IsOptional()
  @IsString()
  @MaxLength(60)
  subject?: string

  @IsOptional()
  @IsString()
  @MaxLength(60)
  room?: string
}

function requireTeacher(user: AuthUser) {
  if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can do this.')
}

@Controller('classroom/timetable')
@UseGuards(AuthGuard)
export class TimetableController {
  constructor(private readonly timetable: TimetableService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.timetable.listForTeacher(user.id)
  }

  @Post()
  create(@Body() body: SlotBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    if (body.endMinute <= body.startMinute) throw new ForbiddenException('End time must be after start time.')
    return this.timetable.create(user.id, body)
  }

  @Patch(':id')
  update(@Param() params: SlotIdParam, @Body() body: SlotBody, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    if (body.endMinute <= body.startMinute) throw new ForbiddenException('End time must be after start time.')
    return this.timetable.update(user.id, params.id, body)
  }

  @Delete(':id')
  remove(@Param() params: SlotIdParam, @CurrentUser() user: AuthUser) {
    requireTeacher(user)
    return this.timetable.remove(user.id, params.id)
  }
}

@Controller('children/:childId/timetable')
@UseGuards(AuthGuard)
export class ChildTimetableController {
  constructor(private readonly timetable: TimetableService) {}

  @Get()
  get(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can view a timetable.')
    return this.timetable.forChild(user.id, params.childId)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [TimetableController, ChildTimetableController],
  providers: [TimetableService],
  exports: [TimetableService],
})
export class TimetableModule {}
