import { requireOperator } from '@/console/session';
import { getHealth } from '@/console/health';
import { Card, PageHead } from '@/components/ui';

const WORD = { good: 'Fine', attention: 'Look at this', off: 'For information' } as const;

export default async function HealthPage() {
  await requireOperator();
  const items = await getHealth();
  const order = { attention: 0, good: 1, off: 2 } as const;
  return (
    <>
      <PageHead title="Health" sub="Checked just now. Reload to check again." />
      <Card title="Chairside" flush>
        {[...items].sort((a, b) => order[a.state] - order[b.state]).map((i) => (
          <div className="c-health" key={i.key}>
            <strong><span className={`c-dot ${i.state}`} aria-hidden="true" /><span className="sr-only">{WORD[i.state]}: </span>{i.label}</strong>
            <div>{i.value}{i.note ? <p className="muted small">{i.note}</p> : null}</div>
          </div>
        ))}
      </Card>
      <Card title="Done somewhere else, on purpose">
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li><strong>New versions</strong> go live when you push to GitHub. The database updates itself with each one.</li>
          <li><strong>Passwords and secret keys</strong> live in Vercel and GitHub settings.</li>
          <li><strong>Backups</strong> run in GitHub every night and report here.</li>
        </ul>
      </Card>
    </>
  );
}
