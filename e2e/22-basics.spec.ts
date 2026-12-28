import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import postgres from 'postgres';
import { login, phone, USERS } from './helpers';

/**
 * The SaaS basics (UX audit, 28 Dec 2026; ADR-024). Runs in its own clinic,
 * made through sign-up, so switching to real bills never touches the others.
 */
const clean = async (page: Page, label: string) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${label}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([]);
};
const sql = postgres(process.env.E2E_DATABASE_URL ?? 'postgresql://postgres@localhost:5432/chairside_e2e', { max: 1 });
test.afterAll(() => sql.end());

test('the clinic’s own name and workspace ID are on every screen, and Plan says what they have', async ({ page }) => {
  await login(page, 'owner');
  const side = page.locator('.sidebar');
  await expect(side).toContainText('Demo Dental Group');
  const id = (await side.locator('.ws').innerText()).match(/CS-\d{3}-\d{3}/)![0];
  await page.goto('/settings');
  await clean(page, 'settings');
  await page.getByRole('main').getByRole('link', { name: 'Plan', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pilot plan' })).toBeVisible();
  await expect(page.getByRole('main')).toContainText('No end date');
  await expect(page.getByRole('main')).toContainText(id);
  await expect(page.getByRole('link', { name: /@/ })).toHaveAttribute('href', new RegExp(`subject=.*${id}`));
  await clean(page, 'plan');
  await page.getByRole('link', { name: '← All settings' }).click();
  await expect(page).toHaveURL(/\/settings$/);
});

test('the desk can’t open the owner’s pages', async ({ page }) => {
  await login(page, 'desk');
  for (const [path, words] of [['/settings/plan', 'Only the owner can see the plan.'], ['/settings/activity', 'Only the owner can see everyone’s activity.'], ['/settings/bills', 'Only the owner can change this.']] as const) {
    await page.goto(path);
    await expect(page.getByText(words)).toBeVisible();
  }
});

test('anyone can change their own password', async ({ page, browser }) => {
  await login(page, 'kanpurDesk');
  await page.getByRole('link', { name: await page.locator('.sidebar-foot a.who').innerText() }).click();
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  await clean(page, 'account');
  const change = async (from: string, to: string) => {
    await page.getByLabel('Current password').fill(from);
    await page.getByLabel('New password', { exact: true }).fill(to);
    await page.getByLabel('New password again').fill(to);
    await page.getByRole('button', { name: 'Change password' }).click();
  };
  await change('wrong password', 'another-pass-1');
  await expect(page.getByText('That isn’t your current password.')).toBeVisible();
  await change(USERS.kanpurDesk.password, 'another-pass-1');
  await expect(page.getByRole('status').filter({ hasText: 'Password changed.' })).toBeVisible();
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto('/login');
  await p.getByLabel('Email').fill(USERS.kanpurDesk.email);
  await p.getByLabel('Password').fill('another-pass-1');
  await p.getByRole('button', { name: 'Sign in' }).click();
  await expect(p.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
  await ctx.close();
  await page.reload();
  await change('another-pass-1', USERS.kanpurDesk.password); // leave it as the other tests expect
  await expect(page.getByRole('status').filter({ hasText: 'Password changed.' })).toBeVisible();
});

test('an owner switches to real bills; the test label goes, and old test bills keep it', async ({ browser }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  // A clinic of its own, with one priced item, made straight in the database.
  const tag = String(Date.now()).slice(-6);
  const email = `real-${tag}@demo.local`;
  const [from] = await sql`select password_hash from users where email = ${USERS.owner.email}`;
  const [org] = await sql`insert into organisations (name, parallel_run) values (${`Real Dental ${tag}`}, false) returning id`;
  const [br] = await sql`insert into branches (org_id, name, code, city, state) values (${org!.id}, 'Kanpur', 'RKN', 'Kanpur', 'Uttar Pradesh') returning id`;
  const [u] = await sql`insert into users (org_id, full_name, email, password_hash) values (${org!.id}, 'Dr. Real Owner', ${email}, ${from!.password_hash}) returning id`;
  await sql`insert into memberships (org_id, user_id, role) values (${org!.id}, ${u!.id}, 'owner')`;
  const [d] = await sql`insert into providers (org_id, user_id, full_name) values (${org!.id}, ${u!.id}, 'Dr. Real Owner') returning id`;
  await sql`insert into provider_branches (org_id, provider_id, branch_id) values (${org!.id}, ${d!.id}, ${br!.id})`;
  await sql`insert into catalogue_items (org_id, code, name, default_price_paise, tax_category, hsn_sac_code, gst_rate_bp) values (${org!.id}, 'CONS', 'Consultation', 50000, 'exempt_healthcare', '9993', 0)`;
  const [pt] = await sql`insert into patients (org_id, full_name, phone, sex) values (${org!.id}, 'Meera Realtest', ${phone()}, 'F') returning id`;

  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(USERS.owner.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
  const makeBill = async () => {
    await page.goto(`/bills/new?patient=${pt!.id}`);
    await page.getByLabel('Doctor').selectOption({ label: 'Dr. Real Owner' });
    await page.getByLabel('Add treatment or item').fill('consult');
    await page.getByLabel('Add treatment or item').press('Enter');
    await page.getByRole('button', { name: 'Issue bill' }).click();
    await page.getByRole('button', { name: 'Yes, issue bill' }).click();
    await expect(page.locator('.callout.good')).toContainText(/RKNT?\/\d\d-\d\d\/\d+/);
    const [last] = await sql`select id, number from invoices where org_id = ${org!.id} order by created_at desc limit 1`;
    return last as { id: string; number: string };
  };
  const test1 = await makeBill();
  expect(test1.number).toMatch(/^RKNT\/.*\/00001$/);

  await page.goto('/settings/bills');
  await expect(page.getByRole('heading', { name: 'Your bills are test bills' })).toBeVisible();
  await expect(page.getByText('Kanpur’s bills have no address yet.')).toBeVisible();
  await clean(page, 'real bills');
  const go = page.getByRole('button', { name: 'Switch to real bills' });
  await expect(go).toBeDisabled();
  await page.getByLabel(/We make all our bills in Chairside now/).check();
  await expect(go).toBeDisabled();
  await page.getByLabel(/Our CA has seen a printed bill/).check();
  await go.click();
  await expect(page.getByRole('heading', { name: 'Your bills are real' })).toBeVisible();

  const real = await makeBill();
  expect(real.number).toMatch(/^RKN\/\d\d-\d\d\/000001$/);
  await page.goto(`/invoices/${real.id}/print`);
  await expect(page.locator('.print-doc')).toContainText('Meera Realtest');
  await expect(page.locator('.print-doc')).not.toContainText(/TEST BILL/i);
  await expect(page.locator('.print-doc')).not.toContainText(/GST/); // not registered, so nothing about it
  await page.goto(`/invoices/${real.id}`);
  await expect(page.getByText(/TEST SERIES/)).toHaveCount(0);
  await page.goto(`/invoices/${test1.id}/print`);
  await expect(page.locator('.print-doc')).toContainText('TEST BILL · NOT A TAX INVOICE');
  await page.goto('/settings/bills');
  await expect(page.getByRole('button', { name: 'Go back to test bills' })).toHaveCount(0);
  // Bills: the count is the real one, and a bill can be found by number or name.
  await page.goto('/invoices');
  const title = page.locator('section.card h2').first();
  await expect(title).toHaveText('2 bills');
  await page.getByLabel('Search bills').fill('RKNT/');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(title).toHaveText('1 bill matching “RKNT/”');
  await page.getByLabel('Search bills').fill('meera');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(title).toHaveText('2 bills matching “meera”');
  await page.getByLabel('Search bills').fill('nobody');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByText('No bill matches that.')).toBeVisible();
  await page.getByRole('link', { name: 'Unpaid', exact: true }).click();
  await expect(title).toHaveText('2 unpaid bills');
  await expect(page.getByText('₹1,000.00 due')).toBeVisible();
  await clean(page, 'bills');
  await page.goto('/settings/activity');
  await expect(page.getByRole('cell', { name: 'Switched to real bills' })).toBeVisible();
  await clean(page, 'activity');
  await ctx.close();
});

test('on a phone the menu is one button and the page starts near the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, 'owner');
  expect((await page.locator('#main').boundingBox())!.y).toBeLessThan(230);
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Patients', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Patients', exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
});
