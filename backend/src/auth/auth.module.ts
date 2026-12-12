import { Global, Module } from '@nestjs/common'
import { RateLimiter } from '../common/rate-limit'
import { ClassroomModule } from '../classroom/classroom.controller'
import { MessagingModule } from '../messaging/email.service'
import { AuthController } from './auth.controller'
import { AuthGuard } from './guards'
import { PasswordResetService } from './password-reset.service'
import { SessionService } from './session.service'
import { UsersService } from './users.service'

@Global()
@Module({
  imports: [MessagingModule, ClassroomModule],
  controllers: [AuthController],
  providers: [SessionService, UsersService, AuthGuard, RateLimiter, PasswordResetService],
  exports: [SessionService, UsersService, AuthGuard],
})
export class AuthModule {}
