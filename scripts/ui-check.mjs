// Drives the real app in Chrome: full journey, offline, accessibility audit, screenshots.
// npm run check:ui   (set CHROME=/path/to/chrome if it is not found)
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { serve } from './serve.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'docs', 'screenshots');
const PORT = 4179;
const URL_ = `http://127.0.0.1:${PORT}/`;
const axe = await readFile(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');
await mkdir(SHOTS, { recursive: true });

let server = await serve(PORT);
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true, acceptDownloads: true, locale: 'en-IN' };
const context = await browser.newContext(phone);
const page = await context.newPage();
page.setDefaultTimeout(5000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const shot = async (name, full = false) => {
  if (full) await page.addStyleTag({ content: 'nav{display:none!important}' }); // the fixed bar would land mid-page
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: full });
  if (full) await page.evaluate(() => document.head.querySelectorAll('style').forEach((s) => s.remove()));
};
const open = async (hash) => { await page.goto(`${URL_}#${hash}`); await page.waitForTimeout(80); };
// Wait for the address and for the screen that belongs to it.
const arrive = async (re) => { await page.waitForURL(re); await page.waitForTimeout(80); };
const step = (name) => console.log(`ok  ${name}`);

try {
  // ----- Journey -----
  await page.goto(URL_);
  await page.evaluate(() => document.fonts.ready);
  await page.click('.hero a.btn');
  await page.click('#safe-next');
  assert.match(await page.textContent('.error'), /all four/);
  for (const id of ['sore-true', 'upright-true', 'numb-false', 'child-false']) await page.check(`#${id}`, { force: true });
  await page.click('#safe-next');
  await arrive(/measure\/stop/);
  await shot('stop');
  await open('measure');
  await page.check('#sore-false', { force: true });
  await shot('safety');
  await page.click('#safe-next');
  await arrive(/measure\/prep/);
  step('a sore stops self-measuring');

  await open('measure/cushion');
  assert.match(await page.textContent('h1'), /Hip width/, 'cannot skip steps');
  await page.fill('#r1', '16'); await page.fill('#r2', '16'); await page.click('#step-next');
  assert.match(await page.textContent('.error'), /inch/);
  await page.fill('#r1', '40'); await page.fill('#r2', '43'); await page.click('#step-next');
  assert.match(await page.textContent('.error'), /more than 1 cm/);
  await page.fill('#r2', '40.4');
  await page.evaluate(() => scrollTo(0, 0));
  await shot('measure-hip');
  await page.keyboard.press('Enter');
  for (const [at, a, b] of [['thighL', '46', '46'], ['thighR', '45,5', '45.5'], ['calfL', '42', '42'], ['calfR', '42', '42.4']]) {
    await arrive(new RegExp(`measure/${at}`));
    await page.fill('#r1', a); await page.fill('#r2', b);
    if (at === 'thighL') { await page.evaluate(() => scrollTo(0, 0)); await shot('measure-thigh'); }
    await page.click('#step-next');
  }
  await arrive(/measure\/back/);
  await page.click('#step-next');
  assert.match(await page.textContent('.error'), /Choose one/);
  await page.check('#back-blade', { force: true });
  await page.fill('#r1', '41'); await page.fill('#r2', '41');
  await page.reload();
  assert.equal(await page.inputValue('#r1'), '41', 'answers survive closing the app');
  await shot('measure-back');
  await page.click('#step-next');
  await arrive(/measure\/cushion/);
  await page.fill('#r1', '5');
  await page.evaluate(() => scrollTo(0, 0));
  await shot('measure-cushion');
  await page.click('#step-next');
  await arrive(/#size/);
  const size = await page.textContent('.results');
  for (const want of ['40.2 cm', '39.5 to 42.5 cm', '37 cm', '46 cm']) assert.ok(size.includes(want), `${want} in ${size}`);
  await shot('size', true);
  await open('home');
  await shot('home');
  step('measuring gives the WHO size');

  await open('fit');
  for (const k of ['width', 'depth', 'feet', 'back']) await page.check(`#fit-${k}-true`, { force: true });
  await page.check('#fit-arms-false', { force: true });
  assert.match(await page.textContent('.verdict'), /every day: 1/);
  await shot('fit');
  step('fit check');

  await open('care');
  await shot('care');
  await open('care/tyres');
  await page.click('#care-act');
  assert.match(await page.textContent('main'), /Days left: 7/);
  await shot('care-tyres');
  await page.click('#care-act');
  assert.match(await page.textContent('main'), /Not done yet/, 'undo');
  await page.click('#care-act');
  await open('care');
  const [ics] = await Promise.all([page.waitForEvent('download'), page.click('#remind')]);
  assert.match(await readFile(await ics.path(), 'utf8'), /RRULE:FREQ=DAILY;INTERVAL=7/);
  await open('fix'); await shot('fix');
  await open('fix/brake'); await shot('fix-stop');
  step('care, undo, calendar file, problem helper');

  await open('chairs');
  assert.deepEqual(await page.locator('.chair').evaluateAll((els) => els.map((el) => `${el.hash.slice(-2)} ${el.querySelector('.tag').textContent}`)),
    ['01 Your size', '10 Your size', '04 Close. Ask a professional', '08 Close. Ask a professional']);
  await shot('chairs');
  await page.uncheck('#only');
  assert.equal(await page.locator('.chair').count(), 10);
  await open('chairs/demo-01'); await shot('chair', true);
  step('board shows only matching sizes');

  await open('offer');
  await page.click('#of-make');
  assert.match(await page.textContent('[role=alert]'), /Repair this first/);
  await page.fill('#of-width', '41'); await page.fill('#of-depth', '40'); await page.fill('#of-place', 'Mysuru');
  for (const k of ['brakes', 'frame', 'wheels', 'seat']) await page.check(`#of-${k}`);
  await shot('offer', true);
  await page.click('#of-make');
  const message = await page.textContent('#offer-message');
  await open('desk');
  await page.fill('#paste', 'junk'); await page.click('#pd-add');
  assert.match(await page.textContent('.error'), /No chair code/);
  await page.fill('#pd-name', 'Test partner'); await page.fill('#paste', message); await page.click('#pd-add');
  await shot('desk', true);
  await page.click('text=I checked it. Approve');
  const [board] = await Promise.all([page.waitForEvent('download'), page.click('#export')]);
  const listed = JSON.parse(await readFile(await board.path(), 'utf8'));
  assert.equal(listed.length, 1);
  assert.equal(listed[0].partner, 'Test partner');
  await open('chairs');
  assert.equal(await page.locator('.chair').count(), 11);
  step('give a chair, partner approves it, it appears on the board');

  // ----- Every screen, language and text size: WCAG audit, no sideways scrolling, big targets -----
  const ROUTES = ['home', 'measure', 'measure/stop', 'measure/prep', 'measure/hip', 'measure/back', 'measure/cushion', 'size', 'fit', 'care', 'care/oil', 'fix', 'fix/brake', 'fix/flat', 'chairs', 'chairs/demo-03', 'offer', 'desk', 'settings'];
  const problems = [];
  const audit = async (tab, label) => {
    const found = await tab.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] });
      const out = r.violations.map((v) => `${v.id}: ${v.nodes[0].target} ${v.nodes[0].failureSummary.split('\n')[1] || ''}`);
      if (document.documentElement.scrollWidth > innerWidth) out.push(`scrolls sideways: ${document.documentElement.scrollWidth}`);
      document.querySelectorAll('a,button,select,input:not([type=radio]):not([type=checkbox]),label.pill,label.switch').forEach((el) => {
        const b = el.getBoundingClientRect();
        if (el.id !== 'skip' && b.width && (b.width < 47.5 || b.height < 47.5)) out.push(`small target: ${el.id || el.className} ${Math.round(b.width)}x${Math.round(b.height)}`);
      });
      document.querySelectorAll('nav span, .tile span, .btn, .tag').forEach((el) => { if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push(`text cut: ${el.textContent}`); });
      return out;
    });
    found.forEach((f) => problems.push(`${label}  ${f}`));
  };
  const storageState = await context.storageState();
  let count = 0;
  const auditSet = async ([lang, text, contrast, width]) => {
    const ctx = await browser.newContext({ ...phone, viewport: { width, height: 800 }, storageState, serviceWorkers: 'block' });
    const tab = await ctx.newPage();
    const take = (name) => tab.screenshot({ path: path.join(SHOTS, `${name}.png`) });
    await tab.goto(URL_);
    await tab.evaluate(([l, x, c]) => {
      const s = JSON.parse(localStorage.getItem('chair-companion.v1'));
      localStorage.setItem('chair-companion.v1', JSON.stringify({ ...s, lang: l, text: x, contrast: c }));
    }, [lang, text, contrast]);
    await tab.reload();
    await tab.evaluate(() => document.fonts.ready);
    await tab.evaluate(axe);
    for (const r of ROUTES) {
      await tab.evaluate((x) => { location.hash = x; }, r);
      await tab.waitForTimeout(80);
      await audit(tab, `${lang}/${text}/${contrast ? 'strong' : 'normal'}/${width} #${r}`);
      count += 1;
      if (lang === 'hi' && r === 'home') await take('home-hindi');
      if (lang === 'kn' && r === 'measure/hip') await take('large-text-kannada');
      if (lang === 'ta' && contrast && r === 'care') await take('contrast-tamil');
      if (lang === 'en' && text === 1 && width === 1280 && ['home', 'measure/hip', 'chairs'].includes(r)) await take(`desktop-${r.replace('/', '-')}`);
      if (lang === 'en' && width === 390 && r === 'settings') await take('settings');
    }
    await ctx.close();
  };
  await Promise.all([['en', 1, false, 390], ['hi', 1, false, 360], ['kn', 3, false, 360], ['ta', 3, true, 320], ['ta', 1, false, 360], ['en', 3, true, 1280], ['en', 1, false, 1280]].map(auditSet));
  if (problems.length) { console.log([...new Set(problems)].slice(0, 60).join('\n')); process.exitCode = 1; } else step(`${count} screens audited: no WCAG A/AA problems found, no sideways scroll, targets 48 px or more`);

  // ----- Offline: stop the server completely -----
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForTimeout(500);
  await new Promise((done) => { server.close(done); server.closeAllConnections(); });
  server = null;
  errors.length = 0;
  await page.goto(`${URL_}#chairs`);
  await page.waitForSelector('.chair');
  await page.evaluate(() => { location.hash = 'settings'; });
  await page.click('#delete'); await page.click('#delete');
  assert.deepEqual(await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('chair-companion.v1')); return [s.result, s.care, s.desk.listed]; }), [null, {}, []]);
  assert.deepEqual(errors.filter((e) => !/ERR_CONNECTION_REFUSED/.test(e)), []);
  step('works with the server off; delete everything works');
} catch (e) {
  console.error(e.stack, page.url(), '\nPage errors:', errors);
  await shot('../../node_modules/failure').catch(() => {});
  process.exitCode = 1;
} finally {
  await browser.close();
  if (server) server.close();
}
