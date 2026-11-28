// Tuning helper: node tune.mjs "<query1>" "<query2>" ... → /tmp/tune_<i>.png (center crop of hero)
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/local/bin/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const qs = process.argv.slice(2);
for (const [i, q] of qs.entries()) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:4173/?still&' + q, { waitUntil: 'networkidle' });
  await page.waitForTimeout(7000);
  await page.screenshot({ path: `/tmp/tune_${i}.png`, clip: { x: 420, y: 0, width: 600, height: 900 } });
  await page.close();
}
await browser.close(); process.exit(0);
