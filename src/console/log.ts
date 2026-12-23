import type { DB, Tx } from '@/db/client';
import { operatorLog } from '@/db/schema';

/** Who is acting in the console. Never mixed with a clinic's TenantContext. */
export interface Operator {
  id: string;
  fullName: string;
  email: string;
}

/**
 * Write one line to the console's own log. No patient details, amounts,
 * passwords or links: `detail` is a short sentence a person can read.
 */
export async function logOperator(
  db: DB | Tx,
  operator: Pick<Operator, 'id'> | null,
  action: string,
  opts: { clinic?: { id: string; name: string } | null; detail?: string } = {},
): Promise<void> {
  await db.insert(operatorLog).values({
    operatorId: operator?.id ?? null,
    action,
    clinicId: opts.clinic?.id ?? null,
    clinicName: opts.clinic?.name ?? null,
    detail: opts.detail ?? null,
  });
}
