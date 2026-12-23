import Link from 'next/link';
import { requireOperator } from '@/console/session';
import { findPeople } from '@/console/people';
import { Card, PageHead } from '@/components/ui';

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireOperator();
  const { q = '' } = await searchParams;
  const people = await findPeople(q);
  return (
    <>
      <PageHead title="People" sub="Find anyone who works at a clinic, to help them sign in. Patients aren’t searched here." />
      <form className="search-row" role="search">
        <label className="sr-only" htmlFor="q">Name or email</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Name or email" autoFocus autoComplete="off" />
        <button className="primary" type="submit">Find</button>
      </form>
      {q.trim().length >= 2 ? (
        <Card title={people.length ? `${people.length} found` : 'Nobody found'} flush>
          {people.length === 0 ? <div className="body muted">No staff member matches “{q}”.</div> : (
            <div className="tablewrap"><table className="stack-table">
              <thead><tr><th scope="col">Name</th><th scope="col">Clinic</th><th scope="col">Access</th><th scope="col">Login</th></tr></thead>
              <tbody>{people.map((p) => (
                <tr key={p.id}><td className="strong" data-label="Name">{p.fullName}<div className="muted small">{p.email ?? 'No email'}</div></td><td data-label="Clinic"><Link className="link" href={`/console/clinics/${p.clinicId}`}>{p.clinicName}</Link></td><td data-label="Access">{p.roles || 'None'}</td><td data-label="Login">{!p.email ? 'None' : !p.active ? 'Off' : p.hasPassword ? 'Works' : 'No password yet'}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </Card>
      ) : null}
    </>
  );
}
