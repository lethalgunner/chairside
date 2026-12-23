import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { totpCode, totpStep } from '../src/console/totp';
import { login, phone } from './helpers';

/**
 * Chairside Admin, end to end (ADR-023): set up with a phone code, prepare a
 * clinic, hand it over, claim it as its owner, pause it, and show the demo.
 */
test.describe.configure({ mode: 'serial' });
const PW = 'a console password for tests';
let secret = '';
let used = 0;
let admin: BrowserContext;
let page: Page;
let claimUrl = '';
const clinic = `Smile Dental ${Date.now() % 100000}`;
const ownerEmail = `claim-${Date.now()}@demo.local`;

/** A code never used before: each works once, so wait for the next 30 seconds if need be. */
async function code(): Promise<string> {
  while (totpStep(new Date()) <= used) await new Promise((r) => setTimeout(r, 1000));
  used = totpStep(new Date());
  return totpCode(secret, used);
}
const clean = async (p: Page) => expect((await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);

test.beforeAll(async ({ browser }) => {
  admin = await browser.newContext();
  page = await admin.newPage();
});
test.afterAll(async () => {
  await admin.close();
});

test('nobody gets in without its own sign-in', async ({ page: p }) => {
  for (const path of ['/console', '/console/new', '/console/people', '/console/demo', '/console/health', '/console/activity', '/console/requests']) {
    await p.goto(path);
    await expect(p).toHaveURL(/\/console\/login$/);
  }
  // A clinic's own owner is a stranger here too.
  await login(p, 'desk');
  await p.goto('/console');
  await expect(p).toHaveURL(/\/console\/login$/);
  await p.goto('/console/setup');
  await expect(p.getByText('can’t set up the admin panel')).toBeVisible();
});

test('KS sets it up once, with a code from a phone', async () => {
  await login(page, 'owner');
  await page.goto('/console/setup');
  await page.getByLabel('Your current Chairside password').fill('demo-owner-pass');
  await page.getByLabel('New password for Chairside Admin').fill(PW);
  await page.getByLabel('Type the new one again').fill(PW);
  await page.getByRole('button', { name: 'Continue' }).click();
  secret = (await page.locator('.mono').innerText()).replace(/\s/g, '');
  await page.getByLabel('The six digits it shows now').fill('123456');
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.locator('.callout.warn[role=alert]')).toContainText('isn’t right');
  await page.getByLabel('The six digits it shows now').fill(await code());
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.locator('.c-codes li')).toHaveCount(8);
  await clean(page);
  await page.getByRole('link', { name: /Open Chairside Admin/ }).click();
  await expect(page.getByRole('heading', { name: 'Clinics', level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Demo Dental Group' })).toBeVisible();
  await clean(page);
  await page.goto('/console/setup');
  await expect(page.getByRole('link', { name: /It’s set up/ })).toBeVisible();
});

test('signs out and back in', async () => {
  await page.goto('/console');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/console\/login$/);
  await page.getByLabel('Email').fill('owner@demo.local');
  await page.getByLabel('Password').fill(PW);
  await page.getByLabel('Code from your phone').fill('000000');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('.callout.warn[role=alert]')).toContainText('didn’t match');
  await expect(page.getByLabel('Email')).toHaveValue('owner@demo.local'); // typing is kept
  await page.getByLabel('Code from your phone').fill(await code());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Clinics', level: 1 })).toBeVisible();
});

test('prepares a clinic and gets a link to send', async () => {
  await page.getByRole('link', { name: 'New clinic' }).click();
  await page.getByLabel('Clinic name').fill(clinic);
  await page.getByRole('button', { name: 'Create clinic' }).click();
  await expect(page.getByText('Enter the owner’s name.')).toBeVisible();
  await expect(page.getByLabel('Clinic name')).toHaveValue(clinic);
  await page.getByLabel('City').fill('Nashik');
  await expect(page.getByLabel('State')).toHaveValue('Maharashtra');
  await page.getByLabel('Owner’s name').fill('Dr. Kulkarni');
  await page.getByLabel('Owner’s mobile').fill(phone());
  await clean(page);
  await page.getByRole('button', { name: 'Create clinic' }).click();
  claimUrl = await page.getByLabel('The link').inputValue();
  expect(claimUrl).toMatch(/\/claim\?token=/);
  await expect(page.getByRole('link', { name: 'Send on WhatsApp' })).toHaveAttribute('href', /wa\.me\/91\d{10}\?text=/);
});

test('its owner claims it and lands in a working clinic', async ({ browser }) => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(claimUrl);
  await expect(p.getByRole('heading', { name: `${clinic} is ready` })).toBeVisible();
  await clean(p);
  await p.getByLabel('Your email').fill(ownerEmail);
  await p.getByLabel('Choose a password').fill('my clinic password');
  await p.getByRole('button', { name: 'Take over my clinic' }).click();
  await expect(p.getByText('Tick this to continue.')).toBeVisible();
  await p.getByRole('checkbox', { name: /I agree/ }).check();
  await p.getByRole('button', { name: 'Take over my clinic' }).click();
  await expect(p).toHaveURL(/\/start$/);
  await expect(p.getByText('14 days left')).toBeVisible();
  await p.goto('/settings/catalogue');
  await expect(p.getByText('Root canal, molar')).toBeVisible();
  // The link is spent.
  await p.goto(claimUrl);
  await expect(p.getByRole('heading', { name: 'This link doesn’t work any more' })).toBeVisible();

  // Paused from the console: they can look, not change.
  await page.goto('/console');
  await page.getByRole('link', { name: clinic }).click();
  await expect(page.getByText('Works', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Pause this clinic' }).click();
  await page.getByRole('button', { name: 'Yes, pause this clinic' }).click();
  await expect(page.getByRole('button', { name: 'Resume this clinic' })).toBeVisible();
  await p.goto('/');
  await expect(p.getByText('This clinic is paused.')).toBeVisible();
  await expect(p.getByRole('link', { name: 'New bill' })).toHaveCount(0);
  await p.goto('/settings/export');
  await expect(p.getByRole('heading', { level: 1 })).toContainText(/Export/);
  await page.getByRole('button', { name: 'Resume this clinic' }).click();
  await expect(page.getByRole('button', { name: 'Pause this clinic' })).toBeVisible();
  await p.goto('/');
  await expect(p.getByText('This clinic is paused.')).toHaveCount(0);
  await ctx.close();
});

test('builds the demo clinic and shares it', async ({ browser }) => {
  test.setTimeout(120_000);
  await page.goto('/console/demo');
  await page.getByRole('button', { name: 'Build the demo clinic' }).click();
  await expect(page.getByRole('heading', { name: 'Send it to someone' })).toBeVisible({ timeout: 60_000 });
  await clean(page);
  await page.getByLabel('Who is it for?').fill('Dr. Anshul');
  await page.getByRole('button', { name: 'Make a demo link' }).click();
  const url = await page.getByLabel('The link').inputValue();
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto(url);
  await clean(p);
  await p.getByRole('button', { name: 'Open the sample clinic' }).click();
  await expect(p.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
  await expect(p.getByText('Dr. Ananya Rao').first()).toBeVisible();
  for (const path of ['/queue', '/appointments', '/patients', '/invoices', '/receivables', '/unbilled', '/recalls', '/stock', '/messages', '/gst', '/day-close', '/settings/team']) {
    const r = await p.goto(path);
    expect(r!.status(), path).toBe(200);
    await expect(p.getByText('Something went wrong')).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Switch off' }).first().click();
  await expect(page.getByRole('button', { name: 'Switch off' })).toHaveCount(0);
  await p.goto(url);
  await p.getByRole('button', { name: 'Open the sample clinic' }).click();
  await expect(p.getByRole('heading', { name: 'This demo link has ended' })).toBeVisible();
  await ctx.close();
});

test('people, health, activity and requests read well, on a phone too', async () => {
  await page.goto('/console/people?q=owner@demo');
  await expect(page.getByRole('link', { name: 'Demo Dental Group' })).toBeVisible();
  await page.goto('/console/health');
  await expect(page.getByText('Never reported')).toBeVisible();
  await clean(page);
  await page.goto('/console/activity');
  await expect(page.getByText('Paused the clinic')).toBeVisible();
  await clean(page);
  await page.goto('/console/requests');
  await clean(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/console', '/console/new', '/console/demo', '/console/health', '/console/activity', '/console/people?q=owner']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
});
