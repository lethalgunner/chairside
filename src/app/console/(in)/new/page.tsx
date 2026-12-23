import { requireOperator } from '@/console/session';
import { getLead } from '@/console/leads';
import { getHealth } from '@/console/health';
import { STATES } from '@/domain/branch';
import { CITY_STATE } from '@/domain/starter-prices';
import { Card, PageHead } from '@/components/ui';
import NewClinicForm from './NewClinicForm';

export default async function NewClinicPage({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  await requireOperator();
  const { lead: leadId = '' } = await searchParams;
  const [lead, health] = await Promise.all([leadId ? getLead(leadId) : null, getHealth()]);
  const shared = health.find((h) => h.key === 'isolation')?.state === 'attention';
  return (
    <>
      <PageHead title="New clinic" sub="You prepare it, the owner takes it over with a link." />
      {shared ? <div className="callout warn"><strong>Family clinics only for now.</strong> The database doesn’t keep clinics apart by itself yet. See Health.</div> : null}
      <Card title="The clinic">
        <NewClinicForm states={[...STATES]} cityState={CITY_STATE} lead={lead ? { id: lead.id, clinicName: lead.clinicName, city: lead.city, ownerName: lead.fullName, ownerPhone: lead.phone } : null} />
      </Card>
    </>
  );
}
