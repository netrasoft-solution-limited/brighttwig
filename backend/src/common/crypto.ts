import { createHash, createHmac, randomBytes, randomInt, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>

/** URL-safe random token with `bytes` of entropy. */
export const randomToken = (bytes = 32) => randomBytes(bytes).toString('base64url')

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')

export const sixDigitCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0')

/** Alphabet without look-alike characters (no 0/O, 1/I/L, U). */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'

/** e.g. "K7Q2P9": a classroom join code, short enough to read aloud or write on a board. */
export const classroomCode = () => Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')

/** e.g. "K7Q2P9WX": a per-child code a school hands to a parent, so they can claim that child from home. */
export const familyCode = () => Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')

/** e.g. "bt-k7q2p9wx3n": an unguessable public Jitsi room name (meet.jit.si/<name>) for one scheduled live class. */
export const liveSessionRoomName = () =>
  `bt-${Array.from({ length: 12 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('').toLowerCase()}`

export const hmacSha512Hex = (secret: string, payload: string) => createHmac('sha512', secret).update(payload).digest('hex')

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/* ---------- Passwords (scrypt, built into Node) ---------- */

const SCRYPT = { N: 2 ** 15, r: 8, p: 1, keylen: 64 }
const maxmem = 128 * SCRYPT.N * SCRYPT.r * 2

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const hash = await scrypt(password, salt, SCRYPT.keylen, { ...SCRYPT, maxmem })
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), hash.toString('base64')].join('$')
}

/** A hash that never matches; used to keep response time equal when the email doesn't exist. */
export const DUMMY_PASSWORD_HASH = 'scrypt$32768$8$1$AAAAAAAAAAAAAAAAAAAAAA==$' + 'A'.repeat(86) + '=='

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, n, r, p, saltB64, hashB64] = stored.split('$')
  if (algo !== 'scrypt' || !saltB64 || !hashB64) return false
  const expected = Buffer.from(hashB64, 'base64')
  const actual = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem,
  })
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}
