// Mobile perf probe: Pixel 7 emulation + 4x CPU throttle. Usage: node perf-mobile.mjs [url]
// Prints: time to loader-hidden, JS transferred, avg/p95 frame time + long tasks while scrolling.
import { chromium, devices } from 'playwright';
const url = process.argv[2] || 'http://localhost:4173/';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ ...devices['Pixel 7'] });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
let bytes = 0; page.on('response', async (r) => { try { const b = await r.body(); bytes += b.length; } catch {} });
const t0 = Date.now();
await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !document.querySelector('.loader'), null, { timeout: 120000 });
const tLoad = Date.now() - t0;
await page.waitForTimeout(2500);
const r = await page.evaluate(async () => {
  const lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => lt.push(e.duration))).observe({ type: 'longtask', buffered: false });
  const frames = []; let last = performance.now(); let run = true;
  const f = (t) => { frames.push(t - last); last = t; if (run) requestAnimationFrame(f); }; requestAnimationFrame(f);
  const H = document.documentElement.scrollHeight - innerHeight;
  const dur = 12000; const s = performance.now();
  await new Promise((res) => { const step = () => { const p = (performance.now() - s) / dur; window.scrollTo(0, Math.min(1, p) * H); if (p < 1) requestAnimationFrame(step); else res(); }; step(); });
  run = false;
  frames.sort((a, b) => a - b);
  const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
  return { frames: frames.length, avgMs: +avg.toFixed(1), p95Ms: +frames[Math.floor(frames.length * 0.95)].toFixed(1), longTasks: lt.length, longTaskMs: Math.round(lt.reduce((a, b) => a + b, 0)) };
});
console.log(JSON.stringify({ loadMs: tLoad, MB: +(bytes / 1e6).toFixed(2), ...r }));
await page.close(); await browser.close(); process.exit(0);
