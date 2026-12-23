import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { operatorLog } from '@/db/schema';
import { requireOperator } from '@/console/session';
import { dateTime } from '@/console/format';
import { Card, PageHead } from '@/components/ui';
import { ACTION_WORDS } from './words';

export default async function ActivityPage() {
  await requireOperator();
  const rows = await getDb().select().from(operatorLog).orderBy(desc(operatorLog.at)).limit(200);
  return (
    <>
      <PageHead title="Activity" sub="Everything done from here. It can’t be edited or deleted. If a sign-in isn’t yours, someone has your password and your phone." />
      <Card title="Last 200" flush>
        <div className="tablewrap">
          <table className="stack-table">
            <thead><tr><th scope="col">When</th><th scope="col">What</th><th scope="col">Clinic</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id}><td data-label="When">{dateTime(r.at)}</td><td data-label="What">{ACTION_WORDS[r.action] ?? r.action}{r.detail ? <span className="muted"> · {r.detail}</span> : null}</td>
                <td data-label="Clinic">{r.clinicId && r.action !== 'clinic.delete_unclaimed' ? <Link className="link" href={`/console/clinics/${r.clinicId}`}>{r.clinicName}</Link> : r.clinicName ?? ''}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
