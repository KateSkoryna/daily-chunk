import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { serveDist } from './serve-dist.mjs';
import { goToNextSection, waitForSectionDone } from './section-done.mjs';
import { startDemoLesson } from './start-demo-lesson.mjs';

const distFolder = fileURLToPath(new URL('../dist', import.meta.url));

const server = await serveDist(distFolder);
const browser = await chromium.launch();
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

try {
  step('reach the Gap fill screen');
  await startDemoLesson(page, server.url);
  await page.goto(`${server.url}/lesson/gap-fill`);
  await page.getByText('06 / Fill the gap').waitFor();

  step('see six sentences and a disabled check');
  const picks = [
    ['Pick the article, sentence 1', 'am'],
    ['Pick the article, sentence 2', 'meine'],
    ['Pick the article, sentence 3', 'von der'],
    ['Pick the word, sentence 4', 'Bahnhof'],
    ['Pick the word, sentence 5', 'Fahrkarte'],
    ['Pick the word, sentence 6', 'Gleis'],
  ];
  for (const [group] of picks) {
    await page.getByRole('radiogroup', { name: group }).waitFor();
  }
  const ticketHint = page.getByText(
    'She is looking for her ticket in the bag.',
  );
  assert.equal(await ticketHint.count(), 0);

  step('open and close a hint with the lamp');
  const lamp = page.getByRole('button', {
    name: 'Show the hint for sentence 5',
  });
  await lamp.click();
  await ticketHint.waitFor();
  await lamp.click();
  await ticketHint.waitFor({ state: 'detached' });
  const check = page.getByRole('button', { name: 'Check' });
  assert.equal(await check.getAttribute('aria-disabled'), 'true');

  step('pick every gap, one article wrong');
  for (const [group, option] of picks) {
    assert.equal(await check.getAttribute('aria-disabled'), 'true');
    await page
      .getByRole('radiogroup', { name: group })
      .getByRole('radio', { name: option, exact: true })
      .click();
  }
  assert.notEqual(await check.getAttribute('aria-disabled'), 'true');

  step('check and see five right and one wrong');
  await check.click();
  await page.getByLabel('Wrong').waitFor();
  assert.equal(await page.getByLabel('Correct').count(), 5);
  assert.equal(await page.getByLabel('Wrong').count(), 1);
  assert.equal(await page.getByRole('button', { name: 'Check' }).count(), 0);

  step('see the section screen by itself, then go on');
  await waitForSectionDone(page, 'Sheriff badge: 1 of 7');
  await goToNextSection(page, '/lesson/translate');

  step('read the saved result');
  await page.goto(`${server.url}/dev/storage-check`);
  await page.getByText('gap-fill 5/6', { exact: false }).waitFor();

  assert.deepEqual(problems, []);
  console.log('gap fill e2e passed');
} catch (error) {
  console.error(`gap fill e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
