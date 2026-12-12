import { Injectable, HttpException, HttpStatus } from '@nestjs/common'

/**
 * In-memory fixed-window rate limiter. Fine for a single API instance; move to
 * Redis if BrightTwig ever runs more than one.
 */
@Injectable()
export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>()

  async hit(key: string, limit: number, windowSeconds: number, message: string): Promise<void> {
    const now = Date.now()
    const entry = this.hits.get(key)
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + windowSeconds * 1000 })
      return
    }
    entry.count += 1
    if (entry.count > limit) {
      throw new HttpException(message, HttpStatus.TOO_MANY_REQUESTS)
    }
  }
}
