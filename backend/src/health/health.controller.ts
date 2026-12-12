import { Controller, Get, HttpCode, HttpStatus, Res } from '@nestjs/common'
import type { Response } from 'express'
import { PrismaService } from '../prisma/prisma.service'

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async check(@Res({ passthrough: true }) res: Response) {
    const database = await this.prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false)
    if (!database) res.status(HttpStatus.SERVICE_UNAVAILABLE)
    return { status: database ? 'ok' : 'degraded', checks: { database } }
  }
}
