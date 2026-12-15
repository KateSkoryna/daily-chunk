import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { finishDemoLesson } from './finish-demo-lesson.mjs';
import { serveDist } from './serve-dist.mjs';

const distFolder = fileURLToPath(new URL('../dist', import.meta.url));

const server = await serveDist(distFolder);
const browser = await chromium.launch({
  args: [
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
  ],
});
const page = await browser.newPage({ locale: 'en-US' });
const problems = [];
page.on('pageerror', (error) => problems.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') problems.push(message.text());
});
let currentStep = 'start';
const step = (name) => {
  currentStep = name;
};
const button = (name) => page.getByRole('button', { name, exact: true });
const tab = (name) => page.getByRole('tab', { name, exact: true });
const rows = () => page.getByRole('listitem').locator('visible=true');
const search = () => page.getByRole('textbox', { name: 'Search words' });

async function expectRows(count) {
  await page.waitForFunction(
    (expected) =>
      [...document.querySelectorAll('[role="listitem"]')].filter(
        (row) => row.getClientRects().length > 0,
      ).length === expected,
    count,
  );
}

async function expectCounter(label, value) {
  await page
    .getByText(label, { exact: true })
    .first()
    .locator('xpath=..')
    .getByText(value, { exact: true })
    .waitFor();
}

try {
  await finishDemoLesson(page, server.url, step);
  await page.getByText('Lesson finished').waitFor();

  step('open the word bank from the menu');
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  await button('Menu').click();
  await page
    .getByRole('navigation', { name: 'App menu' })
    .getByRole('link', { name: 'Word bank' })
    .click();
  await page.waitForURL('**/word-bank');

  step('the bottom bar opens a main page in one press, with no tab active');
  const mainTab = (name) => tab(name).locator('visible=true');
  assert.equal(await mainTab('Home').getAttribute('aria-selected'), 'false');
  await mainTab('Lessons').click();
  await page.waitForURL('**/lessons');
  await page.goto(`${server.url}/word-bank`);

  step('the menu opens from the word bank itself, and there is no Back');
  assert.equal(await button('Back').locator('visible=true').count(), 0);
  await button('Menu').locator('visible=true').click();
  await page
    .getByRole('navigation', { name: 'App menu' })
    .getByRole('link', { name: 'Settings' })
    .click();
  await page.waitForURL('**/settings');
  await button('Menu').locator('visible=true').click();
  await page
    .getByRole('navigation', { name: 'App menu' })
    .getByRole('link', { name: 'Word bank' })
    .click();
  await page.waitForURL('**/word-bank');

  step('the three words of the lesson are being learned');
  await expectCounter('Total', '3');
  await expectRows(3);
  await tab('New').click();
  await page.getByText('No words here.').waitFor();
  await tab('Learning').click();
  await expectRows(3);
  await tab('All').click();
  await expectRows(3);

  step('search');
  await search().fill('bahn');
  await expectRows(1);
  assert.match(await rows().first().innerText(), /Bahnhof/);
  await search().fill('');
  await expectRows(3);

  step('filter by word type and gender, then search inside');
  await button('Filter').click();
  await page.getByRole('checkbox', { name: 'noun', exact: true }).click();
  await page.getByRole('checkbox', { name: 'feminine' }).click();
  await page.keyboard.press('Escape');
  await expectRows(1);
  assert.match(await rows().first().innerText(), /Fahrkarte/);
  await search().fill('bahn');
  await page.getByText('No words here.').waitFor();
  await button('Filter · 2').click();
  await page.getByRole('checkbox', { name: 'feminine' }).click();
  await page.getByRole('checkbox', { name: 'masculine' }).click();
  await page.keyboard.press('Escape');
  await expectRows(1);
  assert.match(await rows().first().innerText(), /Bahnhof/);

  step('go back to the full list');
  await search().fill('');
  await button('Filter · 2').click();
  await page.getByRole('checkbox', { name: 'All', exact: true }).click();
  await page.keyboard.press('Escape');
  await expectRows(3);

  step('several word types at once switch the genders off');
  await button('Filter · 1').click();
  await page.getByRole('checkbox', { name: 'verb', exact: true }).click();
  assert.equal(
    await page.getByRole('checkbox', { name: 'masculine' }).isDisabled(),
    true,
  );
  await page.getByRole('checkbox', { name: 'noun', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.getByText('No words here.').waitFor();
  await button('Filter · 1').click();
  await page.getByRole('checkbox', { name: 'All types', exact: true }).click();
  await page.keyboard.press('Escape');
  await expectRows(3);

  step('the filter menu stays on a small screen');
  await page.setViewportSize({ width: 320, height: 568 });
  await button('Filter').click();
  const menu = await page.getByRole('dialog', { name: 'Filter' }).boundingBox();
  assert.ok(menu.y >= 0 && menu.y + menu.height <= 568, JSON.stringify(menu));
  const trigger = await button('Filter').boundingBox();
  const shadowOffset = 4;
  assert.ok(
    menu.x + menu.width + shadowOffset <= trigger.x + trigger.width + 0.5,
    'the menu shadow stays inside the page content',
  );
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 720 });

  step('only one menu is open, and a press outside closes it');
  const openMenus = () =>
    page
      .getByRole('dialog')
      .evaluateAll((all) => all.map((menu) => menu.getAttribute('aria-label')));
  const expectMenus = async (labels) => {
    await page.waitForFunction(
      (expected) =>
        [...document.querySelectorAll('[role="dialog"]')]
          .map((menu) => menu.getAttribute('aria-label'))
          .join() === expected,
      labels.join(),
    );
    assert.deepEqual(await openMenus(), labels);
  };
  await button('Filter').click();
  await button('Sort').click();
  await expectMenus(['Sort']);
  await button('Filter').click();
  await expectMenus(['Filter']);
  await tab('All').click();
  await expectMenus([]);
  await button('Filter').click();
  await search().click();
  await expectMenus([]);
  await page.keyboard.type('bahn');
  await expectRows(1);
  await search().fill('');

  step('sort by word');
  await button('Sort').click();
  await page.getByRole('radio', { name: 'A to Z' }).click();
  await expectRows(3);
  assert.match(await rows().first().innerText(), /Bahnhof/);

  step('the words are still there after a reload');
  await page.reload();
  await expectCounter('Total', '3');
  await expectCounter('Learning', '3');
  await expectRows(3);

  assert.deepEqual(problems, []);
  console.log('word bank e2e passed');
} catch (error) {
  console.error(`word bank e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
