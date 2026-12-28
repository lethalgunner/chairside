import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTIVITY, activityText } from './activity';

const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));

describe('activity log words', () => {
  it('has words for every action the code writes', () => {
    const missing = new Set<string>();
    for (const f of files('src').filter((x) => /\.tsx?$/.test(x) && !/\.test\./.test(x) && !x.includes('domain/activity'))) {
      const src = readFileSync(f, 'utf8');
      if (!src.includes('writeAudit') && !src.includes('auditLog')) continue;
      for (const m of src.matchAll(/\baction: ([^,}\n]+)/g)) for (const q of m[1]!.matchAll(/'([a-z_]+\.[a-z_]+)'/g)) if (!ACTIVITY[q[1]!]) missing.add(`${q[1]} (${f})`);
    }
    expect([...missing]).toEqual([]);
  });
  it('never shows a blank for something new', () => {
    expect(activityText('new.thing_done')).toBe('New thing done');
  });
});
