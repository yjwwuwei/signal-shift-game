import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const build = pathToFileURL(resolve(process.argv[2] ?? 'Signal-Shift.html')).href;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_BIN || undefined,
});

async function run(touch) {
  const context = await browser.newContext({
    offline: true, hasTouch: touch,
    viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 720 },
    reducedMotion: touch ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const errors = [], requests = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { if (/^https?:/.test(r.url())) requests.push(r.url()); });
  await page.clock.install();
  await page.goto(build);
  const get = (id) => page.locator('#' + id);
  const waitFor = (id, value) => get(id).filter({ hasText: new RegExp("^" + value + "$") }).waitFor({ timeout: 3000 });
  const fire = (loc, label) => touch ? loc.tap() : loc.press(label ?? 'Enter');
  assert.equal(await page.getByRole('button', { name: /^Cell [1-9]/ }).count(), 9);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const board = await get('board').boundingBox();
  assert(board.y + board.height <= (touch ? 844 : 720));
  for (const cell of await page.locator('.cell').all()) {
    const box = await cell.boundingBox();
    assert(box.width >= 44 && box.height >= 44);
  }
  if (touch) {
    assert.equal(await get('motion').isChecked(), true);
  } else {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'action');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'motion');
    await page.keyboard.press('Space');
    assert.equal(await get('motion').isChecked(), true);
    await page.keyboard.press('Shift+Tab');
  }
  await fire(get('action'));
  assert.equal(await get('phase').innerText(), 'GET READY');
  await page.keyboard.press('1');
  assert.equal(await get('score').innerText(), '0');
  await page.clock.fastForward(3050);
  await waitFor('phase', 'LIVE');

  const hot = page.getByRole('button', { name: /target diamond/ });
  const hotKey = async () => (await hot.getAttribute('aria-label')).match(/Cell ([1-9])/)[1];
  const firstKey = await hotKey();
  assert.equal(await hot.locator('.mark').textContent(), '◆');
  assert.equal(await hot.locator('.mark').evaluate((el) => getComputedStyle(el).animationName), 'none');
  if (touch) await hot.tap();
  else {
    await page.keyboard.down(firstKey);
    await page.keyboard.down(firstKey);
    await page.keyboard.up(firstKey);
  }
  assert.equal(await get('score').innerText(), '1');
  assert.notEqual(await hotKey(), firstKey);
  const correctKey = await hotKey();
  const wrongKey = correctKey === '1' ? '2' : '1';
  if (touch) await page.getByRole('button', { name: 'Cell ' + wrongKey, exact: true }).tap();
  else await page.keyboard.press(wrongKey);
  assert.equal(await get('combo').innerText(), '0');
  if (!touch) {
    // Exercise the visibility listener without relying on headless tabs changing OS visibility.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitFor('phase', 'PAUSED');
    const frozen = await get('timer').innerText();
    await page.clock.fastForward(6000);
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.equal(await get('timer').innerText(), frozen);
    assert.equal(await get('action').innerText(), 'Resume');
    await fire(get('action'));
    await waitFor('phase', 'LIVE');
  }
  if (touch) await hot.tap();
  else await page.keyboard.press(await hotKey());
  assert.equal(await get('score').innerText(), '2');
  await page.clock.fastForward(30000);
  await waitFor('phase', 'ROUND COMPLETE');
  assert.equal(await get('combo-label').innerText(), 'BEST COMBO');
  assert.equal(await get('combo').innerText(), '1');
  assert.match(await get('median').innerText(), /^\d+ ms$/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'action');
  if (process.env.SCREENSHOT_DIR) {
    await page.screenshot({ path: resolve(process.env.SCREENSHOT_DIR, touch ? 'touch-result.png' : 'keyboard-result.png') });
  }
  await fire(get('action'));
  assert.equal(await get('phase').innerText(), 'GET READY');
  assert.equal(await get('score').innerText(), '0');
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log(touch ? 'PASS: 390x844 emulated touch, offline, reduced motion + replay' :
    'PASS: 1280x720 keyboard, offline, repeat guard, simulated visibility pause + replay');
  await context.close();
}

try {
  await Promise.all([run(false), run(true)]);
} finally {
  await browser.close();
}
