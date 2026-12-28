import { describe, expect, it } from 'vitest';
import { checkDigit, isWorkspaceCode, looksLikeWorkspaceId, readWorkspaceId, showWorkspaceId } from './workspace';

describe('workspace IDs (ADR-024)', () => {
  it('uses the published Damm check digit', () => {
    expect(checkDigit('572')).toBe('4'); // the worked example in Damm's paper
  });
  const codes = Array.from({ length: 900 }, (_, i) => String(10_000 + i * 97)).map((d) => d + checkDigit(d));

  it('catches every single wrong digit and every swap of two neighbours', () => {
    for (const c of codes) {
      expect(isWorkspaceCode(c)).toBe(true);
      for (let i = 0; i < 6; i++) {
        for (let d = 0; d < 10; d++) if (String(d) !== c[i]) expect(isWorkspaceCode(c.slice(0, i) + d + c.slice(i + 1)), `${c} pos ${i} → ${d}`).toBe(false);
        if (i < 5 && c[i] !== c[i + 1]) expect(isWorkspaceCode(c.slice(0, i) + c[i + 1] + c[i] + c.slice(i + 2))).toBe(false);
      }
    }
  });
  it('is shown in one way and read in any', () => {
    const c = codes[5]!;
    const shown = showWorkspaceId(c);
    expect(shown).toMatch(/^CS-\d{3}-\d{3}$/);
    for (const typed of [shown, shown.toLowerCase(), c, ` ${c.slice(0, 3)} ${c.slice(3)} `, `CS ${c.slice(0, 3)} ${c.slice(3)}`]) expect(readWorkspaceId(typed)).toBe(c);
    for (const bad of ['', 'CS-', '12345', 'Dr Vij', `${c}1`, '012345']) expect(readWorkspaceId(bad)).toBeNull();
  });
  it('tells a mistyped ID from a name', () => {
    expect(looksLikeWorkspaceId('CS-123-456')).toBe(true);
    expect(looksLikeWorkspaceId('123 456')).toBe(true);
    expect(looksLikeWorkspaceId('Smile Care')).toBe(false);
    expect(looksLikeWorkspaceId('9822012345')).toBe(false);
  });
});
