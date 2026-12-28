import { requireContext } from '@/lib/auth';
import { myAccount } from '@/services/account';
import { Card, PageHead } from '@/components/ui';
import PasswordForm from './PasswordForm';

/** Your own account: everyone has this, whatever their role (UX audit, 28 Dec). */
export default async function AccountPage() {
  const ctx = await requireContext();
  const me = await myAccount(ctx);
  return (
    <>
      <PageHead title="My account" />
      <Card title={me.fullName}>
        <dl className="facts wide">
          <div><dt>Email you sign in with</dt><dd>{me.email}</dd></div>
          <div><dt>Access</dt><dd>{me.roles.join(' · ')}</dd></div>
        </dl>
        <p className="muted small">To change your name, email or access, ask your clinic’s owner.</p>
      </Card>
      <Card title="Change password"><PasswordForm /></Card>
    </>
  );
}
