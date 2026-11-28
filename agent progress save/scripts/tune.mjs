// Tuning helper: node tune.mjs "<query1>" "<query2>" ... → /tmp/tune_<i>.png (center crop of hero)
// Kept light on purpose: small viewport, one page at a time (software GL is slow).
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/local/bin/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const qs = process.argv.slice(2);
for (const [i, q] of qs.entries()) {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  await page.goto('http://localhost:4173/?still&' + q, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `/tmp/tune_${i}.png`, clip: { x: 280, y: 0, width: 400, height: 600 } });
  await page.close();
  console.log('shot', i, q);
}
await browser.close(); process.exit(0);
