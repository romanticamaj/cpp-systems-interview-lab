/* Optional browser verification. Set PLAYWRIGHT_MODULE to an existing playwright package. */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ headless: true, channel: process.env.BROWSER_CHANNEL || 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const remote = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) remote.push(request.url()); });
  const root = path.resolve(__dirname, '..');
  fs.mkdirSync(path.join(root, 'build'), { recursive: true });
  const url = pathToFileURL(path.join(root, 'index.html')).href;
  const go = async hash => {
    await page.goto(url + hash);
    await page.waitForFunction(h => {
      if (h === '#roadmap') return Boolean(document.querySelector('.route-list'));
      if (h === '#sources') return Boolean(document.querySelector('.repo-block'));
      return document.querySelector('.lesson-link[aria-current="page"]')?.getAttribute('href') === (h === '#unknown' ? '#01-lifetime' : h);
    }, hash);
  };
  await go('#roadmap');
  assert.equal(await page.locator('#lesson-nav .lesson-link').count(), 12);
  await page.screenshot({ path: path.join(root, 'build/desktop-roadmap.png'), fullPage: true });
  const ids = await page.evaluate(() => window.COURSE.lessons.map(l => l.id));
  for (const id of ids) {
    await go('#' + id);
    assert.equal(await page.locator('.lesson-link[aria-current="page"]').getAttribute('href'), '#' + id);
    assert.equal(await page.locator('#complete-lesson').count(), 1);
    assert.equal(await page.locator('.qa details').count() >= 2, true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, id + ' desktop overflow');
    // Check every rendered local source points to an existing file.
    const links = await page.locator('a.local-link').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
    for (const link of links) assert.ok(fs.existsSync(path.join(root, link)), link);
  }
  await go('#08-inheritance');
  const title = await page.locator('h1').textContent();
  await page.locator('.skip-link').focus(); await page.locator('.skip-link').press('Enter');
  assert.equal(await page.locator('h1').textContent(), title);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  await page.locator('#complete-lesson').check();
  await page.reload();
  assert.equal(await page.locator('#complete-lesson').isChecked(), true);
  await page.locator('#complete-lesson').uncheck();
  await page.locator('#interview-toggle').click();
  assert.equal(await page.locator('.goals').isVisible(), false);
  assert.equal(await page.locator('.qa').isVisible(), true);
  await page.locator('.qa summary').first().click();
  assert.equal(await page.locator('.qa details').first().getAttribute('open') !== null, true);
  await page.locator('#interview-toggle').click();
  await go('#03-mutex');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('denied'); } } }));
  await page.locator('#copy-code').click();
  await page.locator('#copy-fallback').waitFor();
  assert.equal(await page.evaluate(() => { const t = document.querySelector('#copy-fallback'); return t.value === window.COURSE.lessons[2].code && t.selectionStart === 0 && t.selectionEnd === t.value.length; }), true);
  await go('#02-races');
  for (let i = 0; i < 4; ++i) await page.locator('#sim-next').click();
  assert.equal(await page.locator('#sim-count').textContent(), '-1');
  await page.locator('#sim-cas').click();
  for (let i = 0; i < 4; ++i) await page.locator('#sim-next').click();
  assert.equal(await page.locator('#sim-count').textContent(), '0');
  await page.screenshot({ path: path.join(root, 'build/desktop-lesson.png'), fullPage: true });
  await go('#unknown');
  assert.equal(await page.locator('.lesson-link[aria-current="page"]').getAttribute('href'), '#01-lifetime');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ids) {
    await go('#' + id);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, id + ' mobile overflow');
  }
  await go('#08-inheritance');
  assert.equal(await page.locator('#sidebar').isVisible(), false);
  await page.locator('#menu-toggle').click();
  assert.equal(await page.locator('#sidebar').isVisible(), true);
  await page.locator('.lesson-link[href="#09-crtp"]').click();
  await page.locator('#sidebar').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('#sidebar').isVisible(), false);
  await page.screenshot({ path: path.join(root, 'build/mobile-lesson.png'), fullPage: true });
  await go('#sources');
  assert.equal(await page.locator('.repo-block').count(), 5);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const denied = await browser.newContext();
  await denied.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw Error('denied'); } }));
  const deniedPage = await denied.newPage();
  await deniedPage.goto(url + '#01-lifetime');
  await deniedPage.locator('#complete-lesson').check();
  assert.equal(await deniedPage.locator('#complete-lesson').isChecked(), true);
  assert.equal(await deniedPage.locator('.storage-warning').count(), 1);
  assert.deepEqual(errors, []);
  assert.deepEqual(remote, []);
  console.log('PASS: file:// offline, all 12 desktop/mobile lessons, persistence, denied storage, skip, copy fallback, simulator, interview mode, navigation, local links; no page errors or remote requests.');
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
