import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { serveDist } from './serve-dist.mjs';

const distFolder = fileURLToPath(new URL('../dist', import.meta.url));
const russian = JSON.parse(
  readFileSync(
    new URL('../../../packages/i18n/src/locales/ru.json', import.meta.url),
  ),
);

const server = await serveDist(distFolder);
const browser = await chromium.launch();
const page = await browser.newPage({ locale: 'en-US' });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

const step = (name) => console.log(`- ${name}`);
const reloadAfterSaving = async () => {
  await page.waitForTimeout(800);
  await page.reload();
};
const digestButton = (time) =>
  page.getByRole('button', { name: `Digest time, ${time}` });

try {
  await page.goto(`${server.url}/settings`);

  step('take 8 words per lesson; a reload keeps it');
  await page.getByRole('button', { name: 'Words per lesson, 6 words' }).click();
  await page.getByRole('radio', { name: '8 words' }).click();
  await reloadAfterSaving();
  await page
    .getByRole('button', { name: 'Words per lesson, 8 words' })
    .waitFor();

  step('turn the daily word check off; it stays off after a reload');
  await page
    .getByRole('button', { name: 'Times a day, 3 times a day' })
    .click();
  await page.getByRole('radio', { name: 'Off' }).click();
  await reloadAfterSaving();
  await page.getByRole('button', { name: 'Times a day, Off' }).waitFor();

  step('pick a digest time; a reload keeps it');
  await digestButton('08:30').click();
  await page.getByRole('radio', { name: '18:00' }).click();
  await digestButton('18:00').waitFor();
  await reloadAfterSaving();
  await digestButton('18:00').waitFor();

  step('choose working days only; a reload keeps it');
  await page.getByRole('button', { name: 'Digest days, Daily' }).click();
  await page.getByRole('radio', { name: 'Working days' }).click();
  await reloadAfterSaving();
  await page
    .getByRole('button', { name: 'Digest days, Working days' })
    .waitFor();

  step('pick one word check a day; a reload keeps it');
  await page.getByRole('button', { name: 'Times a day, Off' }).click();
  await page.getByRole('radio', { name: 'Once a day' }).click();
  await reloadAfterSaving();
  await page.getByRole('button', { name: 'Times a day, Once a day' }).waitFor();

  step('switch the app to Russian: the tab labels change; a reload keeps it');
  await page.getByRole('tab', { name: 'RU', exact: true }).click();
  const homeTab = () =>
    page.getByRole('tab', { name: russian.nav.home }).locator('visible=true');
  await homeTab().waitFor();
  await reloadAfterSaving();
  await page.getByRole('heading', { name: russian.settings.title }).waitFor();
  await homeTab().waitFor();

  assert.deepEqual(errors, []);
  console.log('settings: passed');
} finally {
  await browser.close();
  server.close();
}
