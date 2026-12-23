import { describe, expect, it } from 'vitest';
import { clinicStage, type StageFacts } from './clinic-stage';

const f: StageFacts = { isDemo: false, awaitingClaim: false, linkExpired: false, viewOnly: false, bills: 0, lastBillOn: null, lastClosedOn: null };
const at = (x: Partial<StageFacts>) => clinicStage({ ...f, ...x }, '2026-12-23').key;

describe('clinic stage', () => {
  it('walks from prepared to running', () => {
    expect(at({ awaitingClaim: true })).toBe('unclaimed');
    expect(at({})).toBe('claimed');
    expect(at({ bills: 2, lastBillOn: '2026-12-16' })).toBe('first_bill'); // bills but no closed day is not success
    expect(at({ bills: 9, lastClosedOn: '2026-12-16' })).toBe('running');
    expect(at({ bills: 9, lastClosedOn: '2026-12-15' })).toBe('quiet');
  });
  it('says view-only and demo first', () => {
    expect(at({ bills: 9, lastClosedOn: '2026-12-22', viewOnly: true })).toBe('view_only');
    expect(at({ isDemo: true, bills: 900 })).toBe('demo');
  });
  it('asks for a new link when the old one ran out', () => {
    expect(clinicStage({ ...f, awaitingClaim: true, linkExpired: true }, '2026-12-23')).toMatchObject({ label: 'Link expired', next: 'Send a new link' });
  });
});
