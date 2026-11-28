// Mobile QA screenshot: node "agent progress save/scripts/shot-mobile.mjs" [W] [H]  (needs `npx vite preview --port 4173`)
// Saves hero + coin step 0 at the given viewport to agent progress save/preview/m-*.png
import { chromium } from 'playwright';
const W = +(process.argv[2] || 390), H = +(process.argv[3] || 844);
const out = 'agent progress save/preview/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/local/bin/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
const logs = [];
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message.slice(0, 300)));
await page.goto('http://localhost:4173/?still', { waitUntil: 'networkidle' });
await page.waitForTimeout(6000);
await page.screenshot({ path: out + `m${W}-hero.png` });
const top = await page.evaluate(() => document.getElementById('showcase')?.offsetTop || 0);
await page.evaluate((y) => window.scrollTo(0, y), top + H * 1.5);
await page.waitForTimeout(5000);
await page.screenshot({ path: out + `m${W}-coin1.png` });
console.log(logs.join('\n') || 'no page errors');
await browser.close(); process.exit(0);
