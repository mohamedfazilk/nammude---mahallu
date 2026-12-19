import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';

const SCRYPT_KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }
  const expectedBuffer = Buffer.from(expectedHex, 'hex');
  const derivedBuffer = scryptSync(password, salt, expectedBuffer.length);
  if (derivedBuffer.length !== expectedBuffer.length) {
    return false;
  }
  return timingSafeEqual(derivedBuffer, expectedBuffer);
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function parseDurationSeconds(raw: string | undefined, fallbackSeconds: number): number {
  if (!raw) {
    return fallbackSeconds;
  }
  const match = /^(\d+)([smhd])$/.exec(raw.trim());
  if (!match) {
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackSeconds;
  }
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1,
    m: 60,
    h: 3600,
    d: 86400,
  };
  return amount * (multipliers[unit] ?? 60);
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLength), 'base64');
}

export interface JwtBasePayload {
  sub: string;
  iat: number;
  exp: number;
  jti: string;
}

export function signJwt<T extends Record<string, unknown>>(
  payload: T,
  secret: string,
  ttlSeconds: number,
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
    jti: randomBytes(12).toString('hex'),
  };
  const headerSegment = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadSegment = toBase64Url(JSON.stringify(fullPayload));
  const signingInput = `${headerSegment}.${payloadSegment}`;
  const signature = toBase64Url(createHmac('sha256', secret).update(signingInput).digest());
  return `${signingInput}.${signature}`;
}

export function verifyJwt<T extends JwtBasePayload>(token: string, secret: string): T | null {
  const segments = token.split('.');
  if (segments.length !== 3) {
    return null;
  }
  const [headerSegment, payloadSegment, signatureSegment] = segments;
  if (!headerSegment || !payloadSegment || !signatureSegment) {
    return null;
  }
  const signingInput = `${headerSegment}.${payloadSegment}`;
  const expectedSignature = toBase64Url(createHmac('sha256', secret).update(signingInput).digest());
  const providedBuffer = Buffer.from(signatureSegment, 'utf8');
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(fromBase64Url(payloadSegment).toString('utf8')) as T;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
