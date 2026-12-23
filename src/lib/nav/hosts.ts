/**
 * Which address serves what (ADR-023). Pure, so the rules can be tested.
 * With ADMIN_HOST set (say admin.chairside.in), Chairside Admin answers only
 * there, and that address serves nothing else. Without it, the console is at
 * /console on the normal address.
 */
export type HostRule = 'console' | 'not_found' | 'to_console' | 'app';

export function hostRule(host: string | null, pathname: string, adminHost: string | undefined): HostRule {
  const isConsole = pathname === '/console' || pathname.startsWith('/console/');
  const admin = adminHost?.trim().toLowerCase();
  if (!admin) return isConsole ? 'console' : 'app';
  const onAdmin = (host ?? '').toLowerCase().split(':')[0] === admin.split(':')[0];
  if (onAdmin) return isConsole || pathname === '/api/health' ? 'console' : 'to_console';
  return isConsole ? 'not_found' : 'app';
}
