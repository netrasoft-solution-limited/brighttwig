import { Injectable, Logger, Module, ServiceUnavailableException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { Env } from '../config/env'

export type OutboundEmail = {
  to: string
  subject: string
  /** Plain text; the HTML version is generated from it. */
  text: string
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Simple, readable HTML version of a plain-text email (links stay clickable). */
export function emailHtml(text: string): string {
  const body = escapeHtml(text)
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')
    .replace(/\n/g, '<br>')
  return `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1f2937;max-width:560px;margin:0 auto;padding:24px"><p style="font-size:18px;font-weight:bold;margin:0 0 16px">BrightTwig</p><div>${body}</div></body></html>`
}

const maskEmail = (email: string) => {
  const [user, domain] = email.split('@')
  return `${user.slice(0, 2)}***@${domain ?? ''}`
}

/**
 * Email through Resend (https://resend.com). In `simulated` mode nothing
 * leaves the server; the message is logged instead, so local development
 * doesn't need a Resend account.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name)

  constructor(private readonly config: ConfigService<Env, true>) {}

  async send(email: OutboundEmail) {
    const to = email.to.trim().toLowerCase()
    if (this.config.get('EMAIL_MODE', { infer: true }) === 'simulated') {
      this.logger.log(`[simulated email -> ${maskEmail(to)}] ${email.subject}\n${email.text}`)
      return
    }

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.get('RESEND_API_KEY', { infer: true })}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: this.config.get('EMAIL_FROM', { infer: true }),
          to: [to],
          subject: email.subject,
          text: email.text,
          html: emailHtml(email.text),
        }),
        signal: AbortSignal.timeout(15_000),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string }
        throw new Error(`Resend ${res.status}: ${data.message ?? 'error'}`)
      }
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e)
      this.logger.error(`Email to ${maskEmail(to)} failed: ${error}`)
      throw new ServiceUnavailableException('We couldn’t send the email just now. Please try again in a minute.')
    }
  }
}

@Module({ providers: [EmailService], exports: [EmailService] })
export class MessagingModule {}
