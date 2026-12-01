import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { serveDist } from './serve-dist.mjs';
import { waitForSectionDone } from './section-done.mjs';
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
  step('reach the Translate screen');
  await startDemoLesson(page, server.url);
  await page.goto(`${server.url}/lesson/translate`);
  await page.getByText('07 / EN → DE').waitFor();
  await page.getByText('Sentence 1 of 3').waitFor();
  await page
    .getByText('My train is late, I am waiting at the station.')
    .waitFor();
  assert.equal(
    await page.getByRole('button', { name: 'Answer by voice' }).count(),
    0,
  );
  const field = page.getByRole('textbox', { name: 'Your translation' });
  const check = page.getByRole('button', { name: 'Check' });
  const nextSentence = page.getByRole('button', {
    name: 'Next →',
    exact: true,
  });
  const isDisabled = async (button) =>
    (await button.getAttribute('aria-disabled')) === 'true';
  assert.equal(await isDisabled(check), true);
  assert.equal(await isDisabled(nextSentence), true);

  step('get one fix for a wrong word, then change the text');
  await field.fill('Mein Zug ist verspätet, ich warte in Bahnhof.');
  await check.click();
  await page.getByText('Almost · 1 fix').waitFor();
  await page
    .getByText('"Warten am Bahnhof" = at the station.', {
      exact: false,
    })
    .waitFor();
  assert.equal(await isDisabled(check), true);
  assert.equal(await isDisabled(nextSentence), false);
  await field.fill('');
  await page.getByText('Almost · 1 fix').waitFor({ state: 'detached' });

  step('fix the sentence, typed with ae, and count it as right');
  await field.fill('Mein Zug ist verspaetet, ich warte am Bahnhof.');
  await check.click();
  await page.getByText('Correct', { exact: true }).waitFor();
  await nextSentence.click();

  step('leave the second sentence wrong');
  await page.getByText('Sentence 2 of 3').waitFor();
  assert.equal(await field.inputValue(), '');
  assert.equal(await isDisabled(nextSentence), true);
  await field.fill('Ich habe kein Fahrkarte für den Zug.');
  await check.click();
  await page.getByText('Almost · 1 fix').waitFor();
  await nextSentence.click();

  step('get the third sentence right');
  await page.getByText('Sentence 3 of 3').waitFor();
  assert.equal(await isDisabled(nextSentence), true);
  await page.getByRole('button', { name: '← Previous' }).click();
  await page.getByText('Sentence 2 of 3').waitFor();
  assert.equal(
    await field.inputValue(),
    'Ich habe kein Fahrkarte für den Zug.',
  );
  await page.getByText('Almost · 1 fix').waitFor();
  await nextSentence.click();
  await page.getByText('Sentence 3 of 3').waitFor();
  await field.fill('Der Zug nach Berlin fährt von Gleis drei ab.');
  await check.click();
  await page.getByText('Correct', { exact: true }).waitFor();

  step('see the section screen by itself');
  await waitForSectionDone(page, 'Sheriff badge: 1 of 7');

  step('read the saved result');
  await page.goto(`${server.url}/dev/storage-check`);
  await page.getByText('translate 2/3', { exact: false }).waitFor();

  assert.deepEqual(problems, []);
  console.log('translate e2e passed');
} catch (error) {
  console.error(`translate e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
