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

async function expectScore() {
  await page.getByText('Rank 1 of 8').waitFor();
  await page.getByText('1 lesson · 9 to go').waitFor();
  await page.getByText('Next: Texas Ranger').waitFor();
  const ladder = page.getByRole('list', { name: 'Rank ladder' });
  assert.equal(await ladder.getByRole('listitem').count(), 8);
  await ladder.getByText('You').waitFor();
  await ladder.getByText('9 to go', { exact: true }).waitFor();
}

try {
  await finishDemoLesson(page, server.url, step);
  await page.getByText('Lesson finished').waitFor();

  step('open the Score tab');
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  await tab('Score').locator('visible=true').click();
  await page.waitForURL('**/score');

  step('rank 1 with 9 lessons to go');
  await expectScore();
  await page.getByRole('img', { name: 'Rank 1' }).waitFor();

  step('no badge is earned yet');
  for (const name of ['7-day streak', 'Article ace', 'Boss 2 down']) {
    await page
      .getByLabel(`${name}. Not earned yet.`, { exact: false })
      .waitFor();
  }

  step('each badge shows how far the person is');
  await page.getByText('1 of 7 days', { exact: true }).waitFor();
  await page.getByText('0 of 50 answers', { exact: true }).waitFor();
  await page.getByText('0 of 2 bosses', { exact: true }).waitFor();

  step('the rank survives a reload');
  await page.reload();
  await expectScore();

  assert.deepEqual(problems, []);
  console.log('score e2e passed');
} catch (error) {
  console.error(`score e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
