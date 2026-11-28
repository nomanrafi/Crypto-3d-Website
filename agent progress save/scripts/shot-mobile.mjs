// Mobile QA: node "agent progress save/scripts/shot-mobile.mjs"  (needs `npx vite preview --port 4173`)
import { chromium } from 'playwright';
const out = 'agent progress save/preview/';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/local/bin/chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await p.goto('http://localhost:4173/?still', { waitUntil: 'networkidle' });
await p.waitForTimeout(7000);
await p.screenshot({ path: out + '11-mobile-hero.png' });
const ow = await p.evaluate(() => document.documentElement.scrollWidth);
console.log('scrollWidth', ow);
if (process.env.COIN) { const top = await p.evaluate(() => document.getElementById('showcase').offsetTop); await p.evaluate((y) => scrollTo(0, y), top + 844 * 0.5); await p.waitForTimeout(5000); await p.screenshot({ path: out + '12-mobile-coin0.png' }); }
await b.close(); process.exit(0);
