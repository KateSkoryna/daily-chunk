import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { finishDemoLesson } from './finish-demo-lesson.mjs';
import { serveDist } from './serve-dist.mjs';

const distFolder = fileURLToPath(new URL('../dist', import.meta.url));
const russian = JSON.parse(
  readFileSync(
    new URL('../../../packages/i18n/src/locales/ru.json', import.meta.url),
  ),
);

const server = await serveDist(distFolder);
const browser = await chromium.launch({
  args: [
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
  ],
});
const page = await browser.newPage({ locale: 'en-US' });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

const step = (name) => console.log(`- ${name}`);
const reloadAfterSaving = async () => {
  await page.waitForTimeout(800);
  await page.reload();
};
const wordBankText = async () => {
  await page.goto(`${server.url}/word-bank`);
  await page.getByRole('tab', { name: 'All', exact: true }).click();
  return page.getByRole('listitem').locator('visible=true').allInnerTexts();
};
const tabIn = (list, name) =>
  page
    .getByRole('tablist', { name: list })
    .getByRole('tab', { name, exact: true });
const digestButton = (time) =>
  page.getByRole('button', { name: `Digest time, ${time}` });

try {
  step('finish a demo lesson so the Word bank has words');
  await finishDemoLesson(page, server.url);
  await page.goto(`${server.url}/settings`);

  step(
    'take native language RU: the Word bank shows Russian; EN shows English',
  );
  await tabIn('Native language', 'RU').click();
  await page.waitForTimeout(800);
  assert.match((await wordBankText()).join(' '), /вокзал/);
  await page.goto(`${server.url}/settings`);
  await tabIn('Native language', 'EN').click();
  await reloadAfterSaving();
  assert.equal(
    await tabIn('Native language', 'EN').getAttribute('aria-selected'),
    'true',
  );
  assert.match((await wordBankText()).join(' '), /station/);
  await page.goto(`${server.url}/settings`);

  step('the language you learn is German');
  await page
    .getByRole('button', { name: 'Language you learn, Deutsch' })
    .waitFor();

  step('pick a daily goal of 10; a reload keeps it');
  await tabIn('Daily goal', '10').click();
  await reloadAfterSaving();
  assert.equal(
    await tabIn('Daily goal', '10').getAttribute('aria-selected'),
    'true',
  );

  step('turn notifications off: the digest rows disappear and stay hidden');
  await page.getByRole('switch', { name: 'Notifications' }).click();
  await reloadAfterSaving();
  await page.getByRole('switch', { name: 'Notifications' }).waitFor();
  assert.equal(
    await page.getByRole('button', { name: /^Digest time/ }).count(),
    0,
  );
  await page.getByRole('switch', { name: 'Notifications' }).click();
  await digestButton('08:30').waitFor();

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
  await tabIn('App language', 'RU').click();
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
