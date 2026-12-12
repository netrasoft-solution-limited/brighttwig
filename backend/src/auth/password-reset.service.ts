import { Injectable, UnauthorizedException } from '@nestjs/common'
import { safeEqual, sha256, sixDigitCode } from '../common/crypto'
import { EmailService } from '../messaging/email.service'
import { PrismaService } from '../prisma/prisma.service'
import { RateLimiter } from '../common/rate-limit'

const CODE_TTL_MS = 15 * 60_000
const MAX_TRIES = 5

/**
 * Six-digit email codes for password resets. Hashed, single use, five tries,
 * rate limited, and bound to one user and one address.
 */
@Injectable()
export class PasswordResetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
    private readonly limiter: RateLimiter,
  ) {}

  async send(userId: string, email: string, ip: string) {
    const tooMany = 'Too many codes requested. Try again in 15 minutes.'
    await this.limiter.hit(`reset-code:addr:${email}`, 5, 900, tooMany)
    await this.limiter.hit(`reset-code:ip:${ip}`, 20, 900, tooMany)

    const code = sixDigitCode()
    await this.prisma.passwordResetCode.deleteMany({ where: { userId } })
    await this.prisma.passwordResetCode.create({
      data: {
        userId,
        codeHash: sha256(`${userId}:${email}:${code}`),
        expiresAt: new Date(Date.now() + CODE_TTL_MS),
      },
    })
    await this.email.send({
      to: email,
      subject: 'Reset your BrightTwig password',
      text: `Use this code to set a new password for your BrightTwig account:\n\n${code}\n\nIt expires in 15 minutes. If you didn’t ask for this, you can ignore this email.`,
    })
  }

  /** Consumes the code. All failures look the same to the caller. */
  async verify(userId: string, email: string, code: string): Promise<void> {
    const fail = () => new UnauthorizedException('That code is wrong or has expired.')
    const pending = await this.prisma.passwordResetCode.findFirst({
      where: { userId, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    })
    if (!pending) throw fail()

    const expected = sha256(`${userId}:${email}:${code}`)
    if (!safeEqual(pending.codeHash, expected)) {
      const tries = pending.tries + 1
      if (tries >= MAX_TRIES) await this.prisma.passwordResetCode.delete({ where: { id: pending.id } })
      else await this.prisma.passwordResetCode.update({ where: { id: pending.id }, data: { tries } })
      throw fail()
    }
    await this.prisma.passwordResetCode.delete({ where: { id: pending.id } })
  }
}
