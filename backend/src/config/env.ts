/** Validated environment. The app refuses to start if anything required is missing. */
export type Env = {
  NODE_ENV: 'development' | 'test' | 'staging' | 'production'
  PORT: number
  /** Interface to listen on: 127.0.0.1 locally, 0.0.0.0 on a host like Render. */
  HOST: string
  /** Behind a proxy (Vercel → Render): read the client IP from X-Forwarded-For. */
  TRUST_PROXY: boolean
  DATABASE_URL: string
  CORS_ORIGINS: string[]
  /** The one public web address for links in emails and payment redirects — not the CORS allow-list, which can hold several. */
  PUBLIC_WEB_URL: string
  /** Parent session lifetime. */
  SESSION_DAYS: number
  /** `simulated` logs emails instead of sending them; `resend` sends through Resend. */
  EMAIL_MODE: 'simulated' | 'resend'
  RESEND_API_KEY: string
  EMAIL_FROM: string
  /** Photo storage. With both set, uploads go to Publitio; otherwise to UPLOAD_DIR (development only). */
  PUBLITIO_API_KEY: string
  PUBLITIO_API_SECRET: string
  /** Optional Publitio folder id to keep BrightTwig's files together. */
  PUBLITIO_FOLDER_ID: string
  UPLOAD_DIR: string
  /** `simulated` logs what would be sent and marks it paid immediately, for local dev without a Paystack account. */
  PAYSTACK_MODE: 'simulated' | 'live'
  PAYSTACK_SECRET_KEY: string
  /** Shared secret for the internal ops screen that sets each school's billing terms. Empty disables it entirely. */
  OPS_API_KEY: string
}

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}

export function validateEnv(raw: Record<string, unknown>): Env {
  return {
    NODE_ENV: (raw.NODE_ENV as Env['NODE_ENV']) ?? 'development',
    PORT: Number(raw.PORT ?? 4000),
    HOST: (raw.HOST as string) ?? '127.0.0.1',
    TRUST_PROXY: raw.TRUST_PROXY === 'true' || raw.TRUST_PROXY === true,
    DATABASE_URL: required('DATABASE_URL', raw.DATABASE_URL as string | undefined),
    CORS_ORIGINS: String(raw.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    PUBLIC_WEB_URL: (raw.PUBLIC_WEB_URL as string) || String(raw.CORS_ORIGINS ?? 'http://localhost:5173').split(',')[0].trim(),
    SESSION_DAYS: Number(raw.SESSION_DAYS ?? 30),
    EMAIL_MODE: (raw.EMAIL_MODE as Env['EMAIL_MODE']) ?? 'simulated',
    RESEND_API_KEY: (raw.RESEND_API_KEY as string) ?? '',
    EMAIL_FROM: (raw.EMAIL_FROM as string) ?? 'BrightTwig <no-reply@brighttwig.netrasoft.co>',
    PUBLITIO_API_KEY: (raw.PUBLITIO_API_KEY as string) ?? '',
    PUBLITIO_API_SECRET: (raw.PUBLITIO_API_SECRET as string) ?? '',
    PUBLITIO_FOLDER_ID: (raw.PUBLITIO_FOLDER_ID as string) ?? '',
    UPLOAD_DIR: (raw.UPLOAD_DIR as string) ?? 'uploads',
    PAYSTACK_MODE: (raw.PAYSTACK_MODE as Env['PAYSTACK_MODE']) ?? 'simulated',
    PAYSTACK_SECRET_KEY: (raw.PAYSTACK_SECRET_KEY as string) ?? '',
    OPS_API_KEY: (raw.OPS_API_KEY as string) ?? '',
  }
}
