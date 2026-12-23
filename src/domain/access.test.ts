import { describe, expect, it } from 'vitest';
import { clinicAccess, trialEnd } from './access';
import { can, canOrgWide, type Grant } from './permissions';

const none = { plan: 'pilot', trialEndsOn: null, pausedAt: null };

describe('clinic access', () => {
  it('leaves pilot, paying and demo clinics alone', () => {
    for (const plan of ['pilot', 'books', 'demo']) expect(clinicAccess({ ...none, plan }, '2026-12-23')).toEqual({ mode: 'full', trialDaysLeft: null });
    // A leftover trial date on a paying clinic means nothing.
    expect(clinicAccess({ plan: 'books', trialEndsOn: '2026-01-01', pausedAt: null }, '2026-12-23').mode).toBe('full');
  });
  it('counts a 14-day trial with both ends included', () => {
    const end = trialEnd('2026-12-23');
    expect(end).toBe('2027-01-05');
    const row = { plan: 'trial', trialEndsOn: end, pausedAt: null };
    expect(clinicAccess(row, '2026-12-23')).toEqual({ mode: 'full', trialDaysLeft: 14 });
    expect(clinicAccess(row, '2027-01-05')).toEqual({ mode: 'full', trialDaysLeft: 1 });
    expect(clinicAccess(row, '2027-01-06')).toEqual({ mode: 'view_only', why: 'trial_ended' });
  });
  it('pausing wins over everything', () => {
    expect(clinicAccess({ plan: 'books', trialEndsOn: null, pausedAt: new Date() }, '2026-12-23')).toEqual({ mode: 'view_only', why: 'paused' });
  });
});

describe('view-only grants', () => {
  const owner: Grant[] = [{ role: 'owner', branchId: null, viewOnly: true }];
  it('still sees and exports everything', () => {
    for (const c of ['patient.view', 'report.branch', 'report.gst'] as const) expect(can(owner, c, 'b1')).toBe(true);
    expect(canOrgWide(owner, 'data.export')).toBe(true);
  });
  it('changes nothing', () => {
    for (const c of ['patient.register', 'invoice.issue', 'invoice.void', 'receipt.record', 'day.close', 'appointment.manage', 'rx.write', 'staff.manage', 'branch.manage', 'catalogue.manage', 'stock.manage'] as const) {
      expect(can(owner, c, 'b1')).toBe(false);
      expect(canOrgWide(owner, c)).toBe(false);
    }
  });
  it('gives nobody more than their role had', () => {
    expect(can([{ role: 'front_desk', branchId: 'b1', viewOnly: true }], 'report.gst', 'b1')).toBe(false);
  });
});
