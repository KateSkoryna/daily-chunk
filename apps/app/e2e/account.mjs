import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { serveDist } from './serve-dist.mjs';

const distFolder = fileURLToPath(new URL('../dist', import.meta.url));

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
try {
  await page.goto(`${server.url}/account`);

  step('the profile card and the learning rows are shown');
  await page.getByRole('heading', { name: 'My account' }).waitFor();
  await page.getByText('[Your name]', { exact: true }).waitFor();
  await page.getByText('[Your email]', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Your level, B2' }).waitFor();

  step(
    'type a name and pick a sex; the card shows the name; a reload keeps both',
  );
  await page.getByRole('textbox', { name: 'Name' }).fill('Kate');
  await page.getByRole('button', { name: 'Sex, Not chosen' }).click();
  await page.getByRole('radio', { name: 'Female' }).click();
  await reloadAfterSaving();
  await page.getByRole('textbox', { name: 'Name' }).waitFor();
  assert.equal(
    await page.getByRole('textbox', { name: 'Name' }).inputValue(),
    'Kate',
  );
  await page.getByRole('button', { name: 'Sex, Female' }).waitFor();
  await page.getByText('K', { exact: true }).first().waitFor();

  step('pick level C1; a reload keeps it');
  await page.getByRole('button', { name: 'Your level, B2' }).click();
  await page.getByRole('radio', { name: 'C1' }).click();
  await reloadAfterSaving();
  await page.getByRole('button', { name: 'Your level, C1' }).waitFor();

  assert.deepEqual(errors, []);
  console.log('account: passed');
} finally {
  await browser.close();
  server.close();
}
