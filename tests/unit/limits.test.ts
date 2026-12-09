import { describe, expect, it } from 'vitest';
import { checkAndConsumeQuota, createMemoryQuotaStore, parseInviteCodes } from '../../worker/src/limits';

describe('worker/src/limits', () => {
  it('parses comma-separated invite codes case-insensitively', () => {
    const codes = parseInviteCodes(' campus2026 , demo1 , ');
    expect(codes.has('CAMPUS2026')).toBe(true);
    expect(codes.has('DEMO1')).toBe(true);
    expect(codes.size).toBe(2);
  });

  it('rejects invalid invite codes when invite list is configured', async () => {
    const store = createMemoryQuotaStore();
    const res = await checkAndConsumeQuota(store, 'WRONG', {
      inviteCodesRaw: 'CAMPUS2026',
      dailyCodeCap: 5,
      globalDailyCap: 20,
    });
    expect(res.allowed).toBe(false);
    expect(res.status).toBe(403);
    expect(res.reason).toBe('invalid_code');
  });

  it('enforces per-code daily cap and returns friendly 429', async () => {
    const store = createMemoryQuotaStore();
    const now = new Date('2026-12-09T10:00:00Z');
    const cfg = { inviteCodesRaw: 'CAMPUS2026', dailyCodeCap: 2, globalDailyCap: 10 };

    const r1 = await checkAndConsumeQuota(store, 'campus2026', cfg, now);
    const r2 = await checkAndConsumeQuota(store, 'CAMPUS2026', cfg, now);
    const r3 = await checkAndConsumeQuota(store, 'CAMPUS2026', cfg, now);

    expect(r1.allowed).toBe(true);
    expect(r1.remainingForCode).toBe(1);
    expect(r2.allowed).toBe(true);
    expect(r2.remainingForCode).toBe(0);
    expect(r3.allowed).toBe(false);
    expect(r3.status).toBe(429);
    expect(r3.reason).toBe('code_cap');
  });

  it('enforces global daily cap across different codes', async () => {
    const store = createMemoryQuotaStore();
    const now = new Date('2026-12-09T10:00:00Z');
    const cfg = { inviteCodesRaw: 'A,B', dailyCodeCap: 5, globalDailyCap: 2 };

    expect((await checkAndConsumeQuota(store, 'A', cfg, now)).allowed).toBe(true);
    expect((await checkAndConsumeQuota(store, 'B', cfg, now)).allowed).toBe(true);

    const r3 = await checkAndConsumeQuota(store, 'A', cfg, now);
    expect(r3.allowed).toBe(false);
    expect(r3.status).toBe(429);
    expect(r3.reason).toBe('global_cap');
  });
});
