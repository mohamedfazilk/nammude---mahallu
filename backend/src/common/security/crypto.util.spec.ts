import {
  hashPassword,
  parseDurationSeconds,
  signJwt,
  verifyJwt,
  verifyPassword,
} from './crypto.util';

describe('crypto.util', () => {
  it('hashes and verifies passwords with scrypt', () => {
    const stored = hashPassword('MahalluPass#2026');
    expect(stored.startsWith('scrypt$')).toBe(true);
    expect(verifyPassword('MahalluPass#2026', stored)).toBe(true);
    expect(verifyPassword('WrongPassword', stored)).toBe(false);
  });

  it('signs and verifies valid JWT tokens and rejects tampered tokens', () => {
    const token = signJwt(
      { sub: 'user-1', role: 'MEMBER', mahalluId: 'mahallu-1' },
      'super_secret_key_for_test',
      300,
    );
    const decoded = verifyJwt<{ sub: string; role: string; iat: number; exp: number; jti: string }>(
      token,
      'super_secret_key_for_test',
    );
    expect(decoded?.sub).toBe('user-1');
    expect(decoded?.role).toBe('MEMBER');

    const invalidSecret = verifyJwt(token, 'wrong_secret');
    expect(invalidSecret).toBeNull();

    const parts = token.split('.');
    const tampered = `${parts[0]}.${parts[1]}.tampered`;
    expect(verifyJwt(tampered, 'super_secret_key_for_test')).toBeNull();
  });

  it('rejects expired JWT tokens', () => {
    const token = signJwt({ sub: 'user-1' }, 'secret', -10);
    expect(verifyJwt(token, 'secret')).toBeNull();
  });

  it('parses duration strings into seconds', () => {
    expect(parseDurationSeconds('15m', 60)).toBe(900);
    expect(parseDurationSeconds('7d', 60)).toBe(604800);
    expect(parseDurationSeconds(undefined, 120)).toBe(120);
  });
});
