import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { login } from '../e2e/helpers';

/** One story, start to finish, in the demo clinic. Every person here is invented. */
const RAW = 'test-results/help-shots';
mkdirSync(RAW, { recursive: true });

let n = 0;
async function register(page: Page, name: string, sex: 'Female' | 'Male', age: string) {
  await page.goto('/patients/new');
  await page.getByLabel('Mobile').fill(`90000000${String(++n).padStart(2, '0')}`);
  await page.getByLabel('Full name').fill(name);
  await page.getByRole('button', { name: sex, exact: true }).click();
  await page.getByLabel('Age in years').fill(age);
  await page.getByRole('button', { name: 'Register patient' }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  return page.url().replace(/\?.*/, '');
}
async function add(page: Page, what: string) {
  await page.getByLabel('Add treatment or item').fill(what);
  await page.getByLabel('Add treatment or item').press('Enter');
}
async function issue(page: Page) {
  await page.getByRole('button', { name: 'Issue bill' }).click();
  await page.getByRole('button', { name: 'Yes, issue bill' }).click();
  await expect(page.locator('.callout.good')).toContainText('issued');
}
async function pay(page: Page, patient: string, amount: string, mode: string) {
  await page.goto(patient);
  await page.getByRole('link', { name: 'Record payment' }).click();
  await page.getByLabel(/^Amount received/).fill(amount);
  await page.getByRole('button', { name: mode, exact: true }).click();
  await page.getByRole('button', { name: /^Record ₹/ }).click();
  await expect(page.getByRole('status').filter({ hasText: 'recorded at' })).toBeVisible();
}
async function pick(page: Page, branch: string) {
  await page.goto('/');
  await page.locator('#branch-select').selectOption({ label: branch });
  await expect(page.locator('.branch-banner')).toContainText(`Working in ${branch}`);
}
/** The screen without the menu, from the top, `height` tall at most. */
async function shot(page: Page, name: string, height = 620, { whole = false, width = 1120 } = {}) {
  await page.waitForTimeout(600);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.setViewportSize({ width, height: 760 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  const box = (await page.locator(whole ? '.shell' : 'main').boundingBox())!;
  await page.setViewportSize({ width, height: Math.max(760, Math.ceil(box.y + height)) });
  await page.screenshot({ path: `${RAW}/${name}.png`, clip: { x: box.x, y: whole ? 0 : box.y, width: box.width, height: Math.min(height, box.height) } });
  await page.setViewportSize({ width: 1120, height: 760 });
}
function workingDay(): string {
  const d = new Date(Date.now() + 5.5 * 3600_000);
  d.setUTCDate(d.getUTCDate() + 1);
  if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
const clock = (addMin: number) => new Date(Date.now() + (330 + addMin) * 60_000).toISOString().slice(11, 13) + ':00';

test('pictures', async ({ page }) => {
  test.setTimeout(300_000);
  await login(page, 'owner');

  // Doctor's registration number, medicines and a template.
  await page.goto('/settings/doctors');
  await page.getByRole('listitem').filter({ hasText: 'Signs in as' }).filter({ hasText: 'Dr. Demo Owner' }).getByRole('button', { name: 'Edit profile' }).click();
  await page.getByLabel('Registration number').fill('A-12345');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Dr. Demo Owner saved.')).toBeVisible();
  await page.goto('/settings/medicines');
  await page.getByRole('button', { name: 'Add common dental medicines' }).click();
  await expect(page.getByText('common dental medicines added')).toBeVisible();
  await page.getByRole('button', { name: '+ Template' }).click();
  await page.getByLabel('Template name').fill('Root canal');
  await page.getByLabel('Suggest after treatment').selectOption({ label: 'Root canal treatment' });
  const med = page.getByLabel('Add a medicine');
  for (const m of ['Amoxicillin', 'Ibuprofen']) {
    const v = await med.locator('option').filter({ hasText: m }).first().getAttribute('value');
    await med.selectOption(v!);
  }
  await page.getByRole('button', { name: 'Save template' }).click();
  await expect(page.getByText('Root canal saved.')).toBeVisible();

  await page.goto('/settings/reminders');
  await page.getByRole('button', { name: 'Add suggested reminders' }).click();
  await expect(page.getByRole('row').filter({ hasText: '1 day before' })).toBeVisible();
  const quiet = page.getByRole('form', { name: 'Quiet hours and details' });
  await shot(page, 'reminders', 560);
  await quiet.getByLabel('Quiet from').fill(clock(180));
  await quiet.getByLabel('Until').fill(clock(240));
  await quiet.getByRole('button', { name: 'Save' }).click();
  await expect(quiet.getByRole('status')).toHaveText('Saved.');

  await page.goto('/settings/catalogue');
  await shot(page, 'price-list', 600);
  await page.goto('/settings/team');
  await shot(page, 'team', 620);

  await pick(page, 'Demo Pune');
  await page.goto('/settings/import');
  await page.getByLabel('Rows from Excel or a CSV file').fill('Name,Mobile,Gender,Age\nLata Shinde,9000000051,F,61\nImran Sheikh,9000000052,M,38\nGeeta Pawar,90000,F,45');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'with problems' })).toBeVisible();
  await shot(page, 'import', 960);

  // The day.
  await page.goto('/patients/new');
  await page.getByLabel('Mobile').fill('9000000001');
  await page.getByLabel('Full name').fill('Meera Joshi');
  await page.getByRole('button', { name: 'Female', exact: true }).click();
  await page.getByLabel('Age in years').fill('34');
  await shot(page, 'new-patient', 620);
  const meera = await register(page, 'Meera Joshi', 'Female', '34');
  const rohan = await register(page, 'Rohan Kulkarni', 'Male', '52');
  const asha = await register(page, 'Asha Menon', 'Female', '29');

  await page.goto(rohan);
  await page.getByRole('link', { name: 'New bill' }).click();
  await page.getByLabel('Doctor').selectOption({ label: 'Dr. Demo Owner' });
  await add(page, 'root canal');
  await add(page, 'crown');
  await page.getByLabel('Tooth for Root canal treatment').fill('36');
  await page.getByLabel('Tooth for Zirconia crown').fill('36');
  await page.getByLabel('Discount for Root canal treatment').fill('500');
  await page.getByLabel('Reason for discount on Root canal treatment').fill('Senior citizen');
  await shot(page, 'bill', 660, { width: 1360 });
  await issue(page);
  await page.goto(rohan);
  await page.getByRole('link', { name: 'Record payment' }).click();
  await page.getByLabel(/^Amount received/).fill('5000');
  await page.getByRole('button', { name: 'UPI', exact: true }).click();
  await shot(page, 'payment', 560);
  await pay(page, rohan, '5000', 'UPI');

  await page.goto(asha);
  await page.getByRole('link', { name: 'New bill' }).click();
  await page.getByLabel('Doctor').selectOption({ label: 'Dr. Demo Associate' });
  await add(page, 'scaling');
  await issue(page);
  await pay(page, asha, '1500', 'Cash');

  // Meera: a plan, its first sitting, a prescription.
  await page.goto(meera);
  await page.getByRole('link', { name: '+ New plan' }).click();
  await page.getByLabel('Plan name').fill('Lower left RCT and crown');
  await page.getByLabel('Add treatment').fill('root');
  await page.getByLabel('Add treatment').press('Enter');
  await page.getByLabel('Tooth for Root canal treatment').fill('36');
  await page.getByLabel('Add treatment').fill('crown');
  await page.getByLabel('Add treatment').press('Enter');
  await page.getByLabel('Tooth for Zirconia crown').fill('36');
  await page.getByLabel('Sitting for Zirconia crown').fill('2');
  await page.getByRole('button', { name: 'Save plan' }).click();
  await expect(page.getByRole('heading', { name: 'Lower left RCT and crown' })).toBeVisible();
  await page.getByLabel('Done: Root canal treatment, tooth 36').check();
  await page.getByRole('button', { name: 'Mark ticked work done' }).click();
  await expect(page.locator('.tile').filter({ hasText: 'Done, not billed' })).toContainText('₹4,500.00');
  await shot(page, 'plan', 720);
  await page.goto(meera);
  await page.getByRole('link', { name: 'Write prescription' }).click();
  await page.getByRole('button', { name: '★ Root canal' }).click();
  await page.getByLabel('Allergies').fill('None known');
  await shot(page, 'prescription', 720);

  // Tomorrow's bookings.
  const day = workingDay();
  for (const [url, doc, time] of [[meera, 'Dr. Demo Associate', '11:00'], [rohan, 'Dr. Demo Owner', '11:30'], [asha, 'Dr. Demo Associate', '16:00']] as const) {
    await page.goto(url);
    await page.getByRole('link', { name: 'Book appointment' }).click();
    await page.getByLabel('Doctor', { exact: true }).selectOption({ label: doc });
    await page.getByLabel('Date', { exact: true }).fill(day);
    await expect(page.getByRole('status').filter({ hasText: 'Loading free times' })).toHaveCount(0);
    await page.getByRole('radio', { name: time }).click();
    await page.getByRole('button', { name: new RegExp(`^Book ${time}`) }).click();
    await expect(page).toHaveURL(/\/appointments\?date=/);
  }
  await page.goto(`/appointments?date=${day}`);
  await shot(page, 'appointments', 640);
  await page.goto('/messages');
  await expect(page.getByRole('heading', { name: 'Today’s messages' })).toBeVisible();
  await shot(page, 'messages', 460);

  for (const url of [rohan, asha, meera]) {
    await page.goto(url);
    await page.getByRole('button', { name: 'Add to today’s queue' }).click();
    await expect(page.getByText(/Token \d/).first()).toBeVisible();
  }
  await page.goto('/queue');
  await page.getByRole('button', { name: /^Seat/ }).first().click();
  await expect(page.getByText('In chair').first()).toBeVisible();
  await shot(page, 'waiting-room', 420);
  await page.goto(meera);
  await shot(page, 'patient', 760);

  await page.goto('/stock');
  for (const [name, unit, level, got] of [['Nitrile gloves (M)', 'box', '2', '10'], ['Local anaesthetic', 'vial', '10', '8']] as const) {
    await page.getByRole('button', { name: '+ Stock item' }).click();
    await page.getByLabel('Name').fill(name);
    await page.getByLabel('Counted in').selectOption(unit);
    await page.getByLabel('Reorder when down to').fill(level);
    await page.getByRole('button', { name: 'Add item' }).click();
    const row = page.getByRole('row').filter({ hasText: name });
    await row.getByRole('button', { name: `Received: ${name}` }).click();
    await row.getByLabel('How many came').fill(got);
    await row.getByRole('button', { name: 'Save' }).click();
    await expect(row).toContainText(new RegExp(`^.*${got} `));
  }
  await shot(page, 'stock', 520);

  await page.goto('/');
  await shot(page, 'dashboard', 700, { whole: true });

  // ₹2,000 float + ₹1,500 cash = ₹3,500 in the drawer.
  await page.goto('/day-close');
  await page.getByLabel('₹500 notes').fill('6');
  await page.getByLabel('₹100 notes').fill('5');
  await page.getByLabel('Bills in the old system today').fill('2');
  await page.getByLabel('Collected in the old system (₹)').fill('6500');
  await expect(page.getByText('matches exactly')).toBeVisible();
  await shot(page, 'day-close', 1080);
});
