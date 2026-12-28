import { and, eq, isNull } from 'drizzle-orm';
import type { DB } from '@/db/client';
import { organisations } from '@/db/schema';
import { looksLikeWorkspaceId, readWorkspaceId, showWorkspaceId } from '@/domain/workspace';

/**
 * Find a clinic for a command-line tool: by workspace ID (best) or exact name.
 * Two clinics can share a name, so a name that fits more than one is refused
 * with their IDs instead of quietly picking the first (ADR-024).
 */
export async function findOrg(db: DB, typed: string) {
  const code = readWorkspaceId(typed);
  if (looksLikeWorkspaceId(typed) && !code) throw new Error(`${typed} isn't a workspace ID. Check the digits.`);
  const rows = await db.select().from(organisations).where(and(isNull(organisations.sandboxOf), code ? eq(organisations.workspaceCode, code) : eq(organisations.name, typed)));
  if (rows.length > 1) throw new Error(`${rows.length} clinics are called "${typed}". Use the workspace ID: ${rows.map((r) => showWorkspaceId(r.workspaceCode!)).join(' or ')}`);
  return rows[0] ?? null;
}
