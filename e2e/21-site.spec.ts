import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { phone } from './helpers';

/** The public website: every page opens signed out, reads well, and links nowhere broken. */
const PAGES = ['/welcome', '/features', '/pricing', '/security', '/demo', '/privacy', '/terms'];

test('every page opens for anyone, passes the accessibility check and fits a phone', async ({ page }) => {
  for (const path of PAGES) {
    await page.setViewportSize({ width: 1280, height: 900 });
    const r = await page.goto(path);
    expect(r!.status(), path).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations.map((v) => `${path} ${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    await page.setViewportSize({ width: 375, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
});

test('no link or picture is broken', async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const h of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) links.add(h.split('#')[0]!);
    for (const s of await page.locator('img').evaluateAll((is) => is.map((i) => (i as HTMLImageElement).getAttribute('src')!))) links.add(s);
  }
  for (const l of links) expect((await request.get(l)).status(), l).toBe(200);
  expect(links.size).toBeGreaterThan(25);
});

test('the bill adds up as treatments are ticked', async ({ page }) => {
  await page.goto('/welcome');
  const slip = page.locator('.s-slip');
  await expect(slip.locator('.tot')).toContainText('18,050'); // 6,500 + 11,000 + 5% of 11,000
  await page.getByRole('checkbox', { name: /Teeth whitening/ }).check();
  await expect(slip.locator('.tot')).toContainText('28,670'); // + 9,000 + 18%
  for (const n of [/Root canal/, /Zirconia/, /whitening/]) await page.getByRole('checkbox', { name: n }).uncheck();
  await expect(slip).toContainText('Tick a treatment');
});

test('asking for a demo reaches the console, not the page', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: 'Ask for a demo' }).click();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  await page.getByLabel('Your name').fill('Dr. Web Visitor');
  await page.getByLabel('Clinic’s name').fill('Visitor Dental');
  await page.getByLabel('City').fill('Pune');
  await page.getByLabel('Mobile number').fill(phone());
  await page.getByRole('checkbox', { name: /You may contact me/ }).check();
  await page.getByRole('button', { name: 'Ask for a demo' }).click();
  await expect(page.getByText('Thank you. We’ve got it.')).toBeVisible();
});

test('the app’s own front door hasn’t moved', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login/);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('terms and privacy say who runs Chairside and how to write to them', async ({ page }) => {
  await page.goto('/terms');
  await expect(page.getByText('“We” means LethalGunners.')).toBeVisible();
  await page.goto('/privacy');
  await expect(page.getByText('Chairside is run by LethalGunners.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'gunforgunners@gmail.com' })).toHaveAttribute('href', 'mailto:gunforgunners@gmail.com');
});
