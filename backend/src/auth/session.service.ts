import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { Role } from '@prisma/client'
import type { Request, Response } from 'express'
import type { Env } from '../config/env'
import { randomToken, sha256 } from '../common/crypto'
import { PrismaService } from '../prisma/prisma.service'

export const SESSION_COOKIE = 'bt_session'

export type AuthUser = {
  id: string
  parentName: string
  email: string
  role: Role
  /** Set for SCHOOL_ADMIN accounts: which school they administer. */
  schoolId: string | null
  sessionId: string
}

/** Reads the session token from the cookie (web) or a Bearer header (other clients). */
export function tokenFromRequest(req: Request): string | null {
  const auth = req.headers.authorization
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim() || null
  const cookie = req.headers.cookie
  if (!cookie) return null
  for (const part of cookie.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === SESSION_COOKIE) return decodeURIComponent(v.join('='))
  }
  return null
}

/**
 * Opaque server-side sessions. The browser holds a random token in an httpOnly
 * cookie; the database stores only its SHA-256, so a database leak can't be replayed.
 */
@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  private ttlMs() {
    return this.config.get('SESSION_DAYS', { infer: true }) * 86_400_000
  }

  async create(userId: string, req?: Request) {
    const token = randomToken(32)
    const expiresAt = new Date(Date.now() + this.ttlMs())
    await this.prisma.session.create({
      data: {
        userId,
        tokenHash: sha256(token),
        expiresAt,
        userAgent: req?.headers['user-agent']?.slice(0, 300),
        ip: req?.ip,
      },
    })
    return { token, expiresAt }
  }

  async resolve(token: string): Promise<AuthUser | null> {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: true },
    })
    if (!session || session.revokedAt || session.expiresAt <= new Date()) return null
    return {
      id: session.user.id,
      parentName: session.user.parentName,
      email: session.user.email,
      role: session.user.role,
      schoolId: session.user.schoolId,
      sessionId: session.id,
    }
  }

  async revoke(sessionId: string) {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    })
  }

  /** Signs the user out everywhere, e.g. after a password reset. */
  async revokeAllFor(userId: string) {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    })
  }

  setCookie(res: Response, token: string, expiresAt: Date) {
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: ['staging', 'production'].includes(this.config.get('NODE_ENV', { infer: true })),
      path: '/',
      expires: expiresAt,
    })
  }

  clearCookie(res: Response) {
    res.clearCookie(SESSION_COOKIE, { path: '/' })
  }
}
