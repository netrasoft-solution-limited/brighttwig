import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { ChildrenModule } from './children/children.controller'
import { ClassroomModule } from './classroom/classroom.controller'
import { validateEnv } from './config/env'
import { HealthController } from './health/health.controller'
import { LessonsModule } from './lessons/lessons.controller'
import { MessagesModule } from './messages/messages.controller'
import { PrismaModule } from './prisma/prisma.service'
import { StorageModule } from './storage/storage.controller'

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
  ],
  controllers: [HealthController],
})
export class AppModule {}
