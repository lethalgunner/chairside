import { describe, expect, it } from 'vitest';
import { base32Decode, base32Encode, matchTotp, newRecoveryCodes, newTotpSecret, recoveryHash, totpCode, totpStep } from './totp';

// RFC 6238 appendix B, SHA-1 secret "12345678901234567890"; last six of its eight digits.
const secret = base32Encode(Buffer.from('12345678901234567890'));

describe('authenticator codes', () => {
  it.each([
    [59, '287082'],
    [1111111109, '081804'],
    [1111111111, '050471'],
    [1234567890, '005924'],
    [2000000000, '279037'],
  ])('matches the RFC at %i seconds', (t, code) => {
    expect(totpCode(secret, totpStep(new Date(t * 1000)))).toBe(code);
  });
  it('round-trips base32', () => {
    const s = newTotpSecret();
    expect(s).toMatch(/^[A-Z2-7]{32}$/);
    expect(base32Encode(base32Decode(s))).toBe(s);
  });
  it('accepts one step of clock drift and no more', () => {
    const now = new Date(1_800_000_000_000);
    const step = totpStep(now);
    expect(matchTotp(secret, totpCode(secret, step - 1), now, null)).toBe(step - 1);
    expect(matchTotp(secret, totpCode(secret, step + 1), now, null)).toBe(step + 1);
    expect(matchTotp(secret, totpCode(secret, step - 2), now, null)).toBeNull();
    expect(matchTotp(secret, 'abcdef', now, null)).toBeNull();
    expect(matchTotp(secret, '', now, null)).toBeNull();
  });
  it('refuses a code that was already used', () => {
    const now = new Date(1_800_000_000_000);
    const step = totpStep(now);
    expect(matchTotp(secret, totpCode(secret, step), now, step)).toBeNull();
    expect(matchTotp(secret, totpCode(secret, step - 1), now, step)).toBeNull();
  });
  it('recovery codes match however they are typed', () => {
    const { codes, hashes } = newRecoveryCodes();
    expect(new Set(codes).size).toBe(8);
    expect(recoveryHash(` ${codes[0]!.toUpperCase().replace(/-/g, ' ')} `)).toBe(hashes[0]);
  });
});
