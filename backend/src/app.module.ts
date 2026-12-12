import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { ClassroomModule } from './classroom/classroom.controller'
import { validateEnv } from './config/env'
import { HealthController } from './health/health.controller'
import { LessonsModule } from './lessons/lessons.controller'
import { PrismaModule } from './prisma/prisma.service'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    LessonsModule,
    ClassroomModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
