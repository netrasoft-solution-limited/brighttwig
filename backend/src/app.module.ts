import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AttendanceModule } from './attendance/attendance.controller'
import { AuthModule } from './auth/auth.module'
import { ChildrenModule } from './children/children.controller'
import { ClassroomModule } from './classroom/classroom.controller'
import { ComplianceModule } from './compliance/compliance.controller'
import { validateEnv } from './config/env'
import { FinanceModule } from './finance/finance.controller'
import { GradingModule } from './grading/grading.controller'
import { HealthController } from './health/health.controller'
import { InsightsModule } from './insights/insights.controller'
import { LessonsModule } from './lessons/lessons.controller'
import { LibraryModule } from './library/library.controller'
import { LiveSessionsModule } from './live-sessions/live-sessions.controller'
import { MessagesModule } from './messages/messages.controller'
import { OpsModule } from './ops/ops.controller'
import { PaymentsModule } from './payments/payments.controller'
import { PayrollModule } from './payroll/payroll.controller'
import { PrismaModule } from './prisma/prisma.service'
import { SchoolsModule } from './schools/schools.controller'
import { StaffModule } from './staff/staff.controller'
import { StorageModule } from './storage/storage.controller'
import { TimetableModule } from './timetable/timetable.controller'
import { TutorsModule } from './tutors/tutors.controller'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    ChildrenModule,
    LessonsModule,
    ClassroomModule,
    StorageModule,
    MessagesModule,
    SchoolsModule,
    PaymentsModule,
    OpsModule,
    AttendanceModule,
    GradingModule,
    TimetableModule,
    FinanceModule,
    StaffModule,
    TutorsModule,
    LibraryModule,
    PayrollModule,
    ComplianceModule,
    InsightsModule,
    LiveSessionsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
