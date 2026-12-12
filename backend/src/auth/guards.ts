import { CanActivate, createParamDecorator, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import type { Request } from 'express'
import { SessionService, tokenFromRequest, type AuthUser } from './session.service'

type AuthedRequest = Request & { user?: AuthUser }

/** The signed-in parent (set by AuthGuard). */
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext) =>
  ctx.switchToHttp().getRequest<AuthedRequest>().user,
)

/** Requires a valid session. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly sessions: SessionService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>()
    const token = tokenFromRequest(req)
    const user = token ? await this.sessions.resolve(token) : null
    if (!user) throw new UnauthorizedException('Sign in to continue')
    req.user = user
    return true
  }
}
