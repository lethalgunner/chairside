/**
 * The website's pictures, taken from the demo clinic (ADR-023), so they always
 * show the real product and never a real person.
 *   DATABASE_URL=<local database with the demo built> SITE_BASE=http://localhost:3200 node scripts/site-shots.mjs <out dir>
 * Writes PNGs; scripts/site-shots.py makes the WebP files in public/site.
 */
import { randomBytes } from 'node:crypto';
import { chromium } from 'playwright';
import postgres from 'postgres';

const base = process.env.SITE_BASE ?? 'http://localhost:3200';
const out = process.argv[2] ?? '/tmp/site';
const sql = postgres(process.env.DATABASE_URL);
const browser = await chromium.launch({ args: ['--lang=en-GB'], env: { ...process.env, LANGUAGE: 'en_GB', LANG: 'en_GB.UTF-8' }, ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}) });
const [org] = await sql`select id from organisations where is_demo`;
if (!org) throw new Error('Build the demo clinic first');
const branch = async (code) => (await sql`select id from branches where org_id = ${org.id} and code = ${code}`)[0].id;

async function as(email, branchId, viewport, scale = 2) {
  const [u] = await sql`select id from users where org_id = ${org.id} and email like ${`${email}@%`}`;
  const id = randomBytes(32).toString('base64url');
  await sql`insert into sessions (id, org_id, user_id, expires_at) values (${id}, ${org.id}, ${u.id}, now() + interval '1 hour')`;
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: 'light', locale: 'en-IN' });
  await ctx.addCookies([{ name: 'cs_session', value: id, url: base }, ...(branchId ? [{ name: 'cs_branch', value: branchId, url: base }] : [])]);
  return ctx.newPage();
}
const wide = { width: 1180, height: 760 };
/** The page without the side bar: what matters, at a size people can read. */
const main = (height) => ({ clip: { x: 210, y: 0, width: 970, height } });
const ban = await branch('BAN');
const shot = async (p, path, name, opt = {}) => {
  await p.goto(base + path);
  await p.waitForTimeout(400);
  if (opt.before) await opt.before(p);
  await p.screenshot({ path: `${out}/${name}.png`, ...(opt.clip ? { clip: opt.clip } : {}) });
};

const owner = await as('owner', null, wide);
await shot(owner, '/', 'today');
const phone = await as('owner', null, { width: 390, height: 800 }, 2);
await shot(phone, '/', 'phone', { before: (p) => p.locator('.tiles').first().evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 14)) });

const desk = await as('desk', ban, wide);
await shot(desk, '/queue', 'queue', main(500));
await shot(desk, '/messages', 'messages', { ...main(640), before: (p) => p.locator('details').first().locator('summary').click() });
await shot(desk, '/day-close', 'day-close', main(690));
await shot(desk, '/unbilled', 'unbilled', main(470));
const doctor = await as('doctor', ban, wide);
const [plan] = await sql`select p.id from treatment_plans p where p.org_id = ${org.id} and p.branch_id = ${ban} and p.title = 'Root canal and crown' and p.status = 'accepted' and exists (select 1 from treatment_plan_items x where x.plan_id = p.id and x.status = 'done') order by p.created_at desc limit 1`;
await shot(doctor, `/plans/${plan.id}`, 'plan', main(560));
// The picture shown when someone shares the website.
const card = await (await browser.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
const today = (await import('node:fs')).readFileSync(`${out}/today.png`).toString('base64');
await card.setContent(`<body style="margin:0;background:#06281e;color:#fff;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;width:1200px;height:630px;overflow:hidden;position:relative"><div style="padding:58px 64px"><div style="font-size:26px;font-weight:700;color:#fbbf24">Chairside</div><div style="font-size:62px;font-weight:750;letter-spacing:-2px;line-height:1.08;margin-top:16px">Every patient seen.<br>Every rupee accounted for.</div></div><img src="data:image/png;base64,${today}" style="position:absolute;left:64px;top:300px;width:1072px;border-radius:12px"></body>`);
await card.screenshot({ path: `${out}/og.png` });
await browser.close();
await sql.end();
