import { ROLE_CAPABILITIES, type Capability, type Role } from '@/domain/permissions';

const NAMES: [Role, string][] = [
  ['owner', 'the owner'],
  ['branch_manager', 'branch managers'],
  ['front_desk', 'the front desk'],
  ['doctor', 'doctors'],
  ['assistant', 'clinical assistants'],
  ['accountant', 'accountants and auditors'],
];

/** "The owner, branch managers and the front desk", worked out from the rules the app enforces. */
export function whoCan(a: { can: string[]; who: string | null }): string {
  if (a.who) return a.who;
  const names = NAMES.filter(([role]) => a.can.some((c) => ROLE_CAPABILITIES[role].includes(c as Capability))).map(([, n]) => n);
  if (names.length === 1 && names[0] === 'the owner') return 'Owner only';
  const s = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] ?? '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}
