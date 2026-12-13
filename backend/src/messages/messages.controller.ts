import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common'
import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { MessagesService } from './messages.service'

class ChildIdParam {
  @IsUUID()
  childId!: string
}

class SendBody {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  text!: string
}

@Controller()
@UseGuards(AuthGuard)
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get('children/:childId/messages')
  thread(@Param() params: ChildIdParam, @CurrentUser() user: AuthUser) {
    return this.messages.thread(user.id, user.role, params.childId)
  }

  @Post('children/:childId/messages')
  send(@Param() params: ChildIdParam, @Body() body: SendBody, @CurrentUser() user: AuthUser) {
    return this.messages.send(user.id, user.role, params.childId, body.text.trim())
  }

  @Get('messages/unread-count')
  async unreadCount(@CurrentUser() user: AuthUser) {
    return { count: await this.messages.unreadCount(user.id, user.role) }
  }
}

@Module({
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
