import { describe, expect, it } from 'vitest';
import { hostRule } from './hosts';

describe('which address serves what', () => {
  it('without an admin address, the console is a path', () => {
    expect(hostRule('app.example', '/console', undefined)).toBe('console');
    expect(hostRule('app.example', '/console/new', '')).toBe('console');
    expect(hostRule('app.example', '/consoles', undefined)).toBe('app');
    expect(hostRule('app.example', '/patients', undefined)).toBe('app');
  });
  it('with one, the console is only there, and nothing else is', () => {
    const a = 'admin.example';
    expect(hostRule('app.example', '/console', a)).toBe('not_found');
    expect(hostRule('ADMIN.example:443', '/console/new', a)).toBe('console');
    expect(hostRule('admin.example', '/', a)).toBe('to_console');
    expect(hostRule('admin.example', '/patients', a)).toBe('to_console');
    expect(hostRule('app.example', '/patients', a)).toBe('app');
  });
});
