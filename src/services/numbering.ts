import { sql } from 'drizzle-orm';
import type { Tx } from '@/db/client';
import { financialYear, financialYearShort } from '@/domain/dates';
import { formatDocumentNumber, type DocumentType } from '@/domain/numbering';
import { makesTestBills } from './bill-series';
import { toInt } from './util';

/**
 * Next gapless number for a branch's series in the FY of `businessDate`.
 *
 * The UPDATE takes a row lock that is held until the surrounding transaction
 * ends: concurrent issuers queue behind it, and a rolled-back transaction
 * gives its number back. A sequence would leak numbers on rollback.
 *
 * Test and real documents count apart on the same row (ADR-024): real ones
 * start at 1 however many test bills came before.
 */
export async function nextDocumentNumber(
  tx: Tx,
  params: { orgId: string; branchId: string; branchCode: string; documentType: DocumentType; businessDate: string },
): Promise<{ number: string; financialYear: string; testSeries: boolean }> {
  const fy = financialYear(params.businessDate);
  const testSeries = await makesTestBills(tx, params.orgId);
  const counter = sql.identifier(testSeries ? 'last_number' : 'real_last_number');
  await tx.execute(sql`
    insert into invoice_series (org_id, branch_id, financial_year, document_type, last_number)
    values (${params.orgId}, ${params.branchId}, ${fy}, ${params.documentType}, 0)
    on conflict (branch_id, financial_year, document_type) do nothing`);
  const rows = await tx.execute(sql`
    update invoice_series set ${counter} = ${counter} + 1
    where branch_id = ${params.branchId} and financial_year = ${fy}
      and document_type = ${params.documentType} and org_id = ${params.orgId}
    returning ${counter} as n`);
  const seq = toInt((rows as unknown as { n: unknown }[])[0]?.n);
  return {
    financialYear: fy,
    testSeries,
    number: formatDocumentNumber({
      branchCode: params.branchCode,
      documentType: params.documentType,
      fyShort: financialYearShort(params.businessDate),
      sequence: seq,
      testSeries,
    }),
  };
}
