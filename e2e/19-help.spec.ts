import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { login, phone } from './helpers';

/**
 * The public help centre (LET-185) and the "just updated" message (LET-186).
 */

async function axeClean(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${label}: ${v.id}`)).toEqual([]);
}
const noSideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test('anyone can read help without signing in, and everything else still asks for a sign-in', async ({ page, request }) => {
  await page.goto('/help');
  await expect(page).toHaveURL(/\/help$/);
  await expect(page.getByRole('heading', { name: 'Help', level: 1 })).toBeVisible();
  await axeClean(page, 'help home');
  await page.getByRole('link', { name: 'Cancel a bill or a payment' }).click();
  await expect(page.getByRole('heading', { name: 'Cancel a bill or a payment', level: 1 })).toBeVisible();
  await expect(page.locator('.help-who')).toContainText('The owner, branch managers and the front desk');
  await axeClean(page, 'article');
  for (const p of ['/', '/patients', '/helpdesk', '/settings/team', '/help-me']) {
    const res = await request.get(p, { maxRedirects: 0 });
    expect(res.status(), p).toBe(307);
    expect(res.headers().location, p).toContain('/login');
  }
  // Public pages set no cookie and carry no session.
  expect((await request.get('/help')).headers()['set-cookie']).toBeUndefined();
});

test('search finds articles by task or by the message on screen, and says so when nothing fits', async ({ page }) => {
  await page.goto('/help');
  const box = page.getByLabel('Search help');
  const hits = page.getByRole('list', { name: 'Search results' });
  await box.fill('forgot password');
  await expect(hits.getByRole('link').first()).toContainText('Sign in, and what to do if you can');
  await axeClean(page, 'search results');
  await box.fill('Not sent: check the internet');
  await expect(hits.getByRole('link').first()).toContainText('What does this message mean?');
  await box.fill('zzqqx');
  await expect(page.getByText('Nothing found for “zzqqx”')).toBeVisible();
  await box.fill('split payment');
  await expect(hits.getByRole('link').first()).toContainText('Take a payment');
  await box.press('Enter');
  await expect(page.getByRole('heading', { name: 'Take a payment', level: 1 })).toBeVisible();
});

test('a wrong help address says so kindly, and old saved links still land', async ({ page }) => {
  const res = await page.goto('/help/no-such-page');
  expect(res!.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'That help page isn’t here' })).toBeVisible();
  await page.goto('/help#import');
  await expect(page.getByRole('heading', { name: 'Bring patients and appointments from your old software' })).toBeVisible();
});

test('the ? on a screen opens that screen’s article in a new tab and leaves a half-filled form alone', async ({ page, context }) => {
  await login(page, 'desk');
  await page.goto('/patients/new');
  await page.getByLabel('Full name').fill('Half Typed');
  const [tab] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: 'Help with this screen' }).click()]);
  await expect(tab.getByRole('heading', { name: 'Register a patient', level: 1 })).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue('Half Typed');
  await axeClean(page, 'screen with ?');
});

test('help survives a save in the app: saving clears the site’s cache, and the pages rebuild by themselves', async ({ page, request }) => {
  await login(page, 'owner');
  await page.goto('/settings/clinic');
  await page.getByRole('button', { name: 'Update come-back gaps' }).click();
  await expect(page.getByText('Come-back gaps saved.')).toBeVisible();
  // First visit after the clear, straight and as a prefetch (what a link in the app does).
  for (const [p, words] of [['/help/set-up-reminders', 'Quiet hours'], ['/help/on-screen-messages', 'Too many attempts'], ['/help', 'Getting started']] as const) {
    const res = await request.get(p);
    expect(res.status(), p).toBe(200);
    expect(await res.text(), p).toContain(words);
  }
  expect((await request.get('/help/bring-your-data', { headers: { RSC: '1', 'Next-Router-Prefetch': '1' } })).status()).toBe(200);
  expect(((await (await request.get('/help/search.json')).json()) as unknown[]).length).toBeGreaterThanOrEqual(35);
});

test('every article opens, with its picture, at phone width and without sideways scrolling', async ({ browser }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/help');
  expect(await noSideways(page), 'home').toBe(true);
  const slugs = ((await (await page.request.get('/help/search.json')).json()) as { slug: string; title: string }[]);
  for (const a of slugs) {
    const res = await page.goto(`/help/${a.slug}`);
    expect(res!.status(), a.slug).toBe(200);
    expect(await noSideways(page), a.slug).toBe(true);
    for (const img of await page.locator('.help-article img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { message: a.slug }).toBe(true);
    }
  }
  await page.goto('/help/team-and-roles');
  await axeClean(page, 'roles table, phone');
  await ctx.close();
});

test('a page opened before an update says to reload, keeps the form, and works after reloading', async ({ page }) => {
  await login(page, 'kanpurDesk');
  await page.goto('/patients/new');
  const fill = async () => {
    await page.getByLabel('Mobile').fill(phone());
    await page.getByLabel('Full name').fill('Asha Updated');
    await page.getByRole('button', { name: 'Female', exact: true }).click();
    await page.getByLabel('Age in years').fill('40');
    await page.getByRole('button', { name: 'Register patient' }).click();
  };
  // An id the server doesn't know is exactly what an old page sends after a deploy.
  await page.route('**/patients/new', (r) => (r.request().method() === 'POST' ? r.continue({ headers: { ...r.request().headers(), 'next-action': '00'.repeat(21) } }) : r.continue()));
  await fill();
  const alert = page.getByRole('alert').filter({ hasText: 'Chairside was just updated.' });
  await expect(alert).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue('Asha Updated');
  await expect(page.getByText('Not sent:')).toHaveCount(0);
  await page.unroute('**/patients/new');
  await alert.getByRole('button', { name: 'Reload the page' }).click();
  await expect(page.getByLabel('Full name')).toHaveValue('');
  await fill();
  await expect(page.getByRole('heading', { name: 'Asha Updated', exact: true })).toBeVisible();
});

test('a sign-in page left open over an update asks for a reload instead of crashing', async ({ page }) => {
  await page.route('**/login', (r) => (r.request().method() === 'POST' ? r.continue({ headers: { ...r.request().headers(), 'next-action': '00'.repeat(21) } }) : r.continue()));
  await page.goto('/login');
  await page.getByLabel('Email').fill('desk@demo.local');
  await page.getByLabel('Password').fill('demo-desk-pass');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Chairside was just updated' })).toBeVisible();
  await axeClean(page, 'updated, signed out');
  await page.unroute('**/login');
  await page.getByRole('button', { name: 'Reload the page' }).click();
  await expect(page.getByLabel('Email')).toBeVisible();
});

test('the sign-in page points to help', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'Can’t sign in?' }).click();
  await expect(page.getByRole('heading', { name: /Sign in, and what to do/ })).toBeVisible();
});
