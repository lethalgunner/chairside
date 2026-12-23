import { describe, expect, it } from 'vitest';
import { hostRule, isSiteHost } from './hosts';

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
  it('knows the website’s own address, with or without www', () => {
    expect(isSiteHost('chairside.example', 'chairside.example')).toBe(true);
    expect(isSiteHost('www.chairside.example:443', 'chairside.example')).toBe(true);
    expect(isSiteHost('app.chairside.example', 'chairside.example')).toBe(false);
    expect(isSiteHost('anything', undefined)).toBe(false);
  });
});
