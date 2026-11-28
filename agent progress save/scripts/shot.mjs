// Screenshot helper: node "agent progress save/scripts/shot.mjs" [url]  (needs `npx vite preview --port 4173` running)
// Saves hero, each coin step and the after-section to agent progress save/preview/.
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:4173/?still';
const ONLY_HERO = process.env.ONLY_HERO === '1';
const out = 'agent progress save/preview/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/local/bin/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(m.type() + ': ' + m.text().slice(0, 300)); });
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message.slice(0, 300)));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(6000);
await page.screenshot({ path: out + '01-hero.png' });
if (ONLY_HERO) { console.log(logs.join('\n')); await browser.close(); process.exit(0); }
const h = await page.evaluate(() => window.innerHeight);
const top = await page.evaluate(() => document.getElementById('showcase')?.offsetTop || 0);
const ONLY = process.env.ONLY_COIN; // e.g. ONLY_COIN=2 → just that coin shot
for (let i = 0; i < 6; i++) {
  if (ONLY !== undefined && String(i) !== ONLY) continue;
  await page.evaluate((y) => window.scrollTo(0, y), top + h * (i + 0.5));
  await page.waitForTimeout(6000);
  await page.screenshot({ path: out + `0${i + 2}-coin${i}.png` });
}
if (ONLY !== undefined) { console.log(logs.join('\n')); await browser.close(); process.exit(0); }
const total = await page.evaluate(() => document.body.scrollHeight);
await page.evaluate((y) => window.scrollTo(0, y), top + h * 7.2);
await page.waitForTimeout(2000);
await page.screenshot({ path: out + '08-after.png' });
await page.evaluate((y) => window.scrollTo(0, y), total);
await page.waitForTimeout(1500);
await page.screenshot({ path: out + '09-footer.png' });
console.log(logs.join('\n') || 'no console errors');
await browser.close();
process.exit(0);
