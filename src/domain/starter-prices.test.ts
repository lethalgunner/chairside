import { describe, expect, it } from 'vitest';
import { STATES } from './branch';
import { checkCatalogueItem } from './catalogue';
import { isValidBranchCode } from './numbering';
import { CITY_STATE, starterRow, stateForCity, STARTER_TREATMENTS, suggestBranchCode } from './starter-prices';

describe('starter treatments', () => {
  it('has unique codes and names', () => {
    expect(new Set(STARTER_TREATMENTS.map((i) => i.code)).size).toBe(STARTER_TREATMENTS.length);
    expect(new Set(STARTER_TREATMENTS.map((i) => i.name)).size).toBe(STARTER_TREATMENTS.length);
  });
  it('never uses the 12% slab, which ended on 22 Sep 2025', () => {
    expect(STARTER_TREATMENTS.map(starterRow).filter((r) => r.gstRateBp === 1200)).toEqual([]);
    expect(starterRow(STARTER_TREATMENTS.find((i) => i.code === 'CZIR')!)).toMatchObject({ gstRateBp: 500, hsnSacCode: '9021' });
  });
  it('every one passes the price-list form’s own checks', () => {
    for (const i of STARTER_TREATMENTS) {
      const r = starterRow(i);
      const res = checkCatalogueItem({ code: r.code, name: r.name, category: r.category, price: '0', taxCategory: r.taxCategory, hsnSacCode: r.hsnSacCode, gstRateBp: r.gstRateBp } as never);
      expect(res.ok, `${i.name}: ${JSON.stringify(res)}`).toBe(true);
      if (r.defaultMinutes !== null) expect(r.defaultMinutes % 5).toBe(0);
    }
  });
});
describe('city help', () => {
  it('makes a valid branch code from anything', () => {
    for (const c of ['Pune', 'Goa', 'Ooty', '', '123', 'नासिक', 'St. Thomas Mount']) expect(isValidBranchCode(suggestBranchCode(c)), c).toBe(true);
    expect(suggestBranchCode('Pune')).toBe('PUN');
  });
  it('only names real states', () => {
    for (const s of Object.values(CITY_STATE)) expect(STATES).toContain(s);
    expect(stateForCity(' PUNE ')).toBe('Maharashtra');
    expect(stateForCity('Atlantis')).toBeNull();
  });
});
