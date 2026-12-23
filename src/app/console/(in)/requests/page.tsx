import Link from 'next/link';
import { requireOperator } from '@/console/session';
import { listLeads } from '@/console/leads';
import { dateTime } from '@/console/format';
import { formatIndianMobile } from '@/domain/phone';
import { Card, Empty, PageHead } from '@/components/ui';
import { ActionForm } from '../../ui';
import { waLink } from '../../shared';
import { deleteLeadAction, leadStatusAction } from '../../actions';

const LABEL: Record<string, string> = { new: 'New', contacted: 'Contacted', won: 'Clinic created', closed: 'Not now' };

export default async function RequestsPage() {
  await requireOperator();
  const leads = await listLeads();
  return (
    <>
      <PageHead title="Demo requests" sub="People who filled in “Book a demo” on the website." />
      <Card title="Requests" note={`${leads.length}`} flush>
        {leads.length === 0 ? <Empty>Nobody yet. They appear here the moment someone fills in the form.</Empty> : (
          <div className="tablewrap"><table className="stack-table">
            <thead><tr><th scope="col">Who</th><th scope="col">Clinic</th><th scope="col">When</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{leads.map((l) => (
              <tr key={l.id}>
                <td className="strong" data-label="Who">{l.fullName}<div className="muted small">{formatIndianMobile(l.phone)}</div></td>
                <td data-label="Clinic">{l.clinicName}, {l.city}{l.chairs ? <div className="muted small">{l.chairs}{/^\d/.test(l.chairs) ? ' chairs' : ''}</div> : null}{l.note ? <div className="small">{l.note}</div> : null}</td>
                <td data-label="When">{dateTime(l.createdAt)}</td>
                <td data-label="Status"><span className={`pill ${l.status === 'new' ? 'due' : l.status === 'won' ? 'paid' : 'exempt'}`}>{LABEL[l.status]}</span></td>
                <td>
                  <div className="page-actions">
                    <a className="secondary-btn" href={waLink(l.phone, `Namaste ${l.fullName}, this is Chairside. You asked for a demo for ${l.clinicName}. When is a good time to show you?`)} target="_blank" rel="noreferrer">WhatsApp</a>
                    {l.status !== 'won' ? <Link className="secondary-btn" href={`/console/new?lead=${l.id}`}>Create clinic</Link> : null}
                    {l.status === 'new' ? <ActionForm action={leadStatusAction} submit="Mark contacted" tone="secondary-btn"><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="contacted" /></ActionForm> : null}
                    {l.status === 'contacted' ? <ActionForm action={leadStatusAction} submit="Not now" tone="secondary-btn"><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="closed" /></ActionForm> : null}
                    <ActionForm action={deleteLeadAction} submit="Delete" tone="danger-btn" confirm={`Delete ${l.fullName}’s details for good?`}><input type="hidden" name="id" value={l.id} /></ActionForm>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </Card>
    </>
  );
}
