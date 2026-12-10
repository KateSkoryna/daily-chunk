import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { serveDist } from './serve-dist.mjs';
import { finishDemoLesson } from './finish-demo-lesson.mjs';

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

try {
  await finishDemoLesson(page, server.url, step);

  step('see the section screen flow into the lesson end by itself');
  await page.getByText('Lesson complete').waitFor({ timeout: 10000 });
  await page.getByText('Lesson finished').waitFor();
  await page.getByText('+240 XP', { exact: true }).first().waitFor();
  await page.getByText('Day streak').waitFor();
  await page.getByText('Accuracy').waitFor();
  await page.getByText('Added to review').waitFor();
  assert.equal(await page.getByText('Tomorrow', { exact: true }).count(), 3);
  assert.equal(await page.getByText(/-day streak/).count(), 0);
  if (process.env.SHOTS) {
    await page.waitForTimeout(1200);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${process.env.SHOTS}/app-lesson-end.png` });
  }

  step('go home with the new XP and no question');
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  assert.equal(await page.getByRole('alertdialog').count(), 0);
  await page.getByText('240', { exact: false }).first().waitFor();
  await page.getByText('1/5', { exact: true }).waitFor();

  step('keep it after a reload');
  await page.goto(`${server.url}/dev/storage-check`);
  await page.getByText('translate 0/3', { exact: false }).waitFor();
  await page.getByText('review logs: 3').waitFor();
  await page.goto(server.url);
  await page.getByText('240', { exact: false }).first().waitFor();

  assert.deepEqual(problems, []);
  console.log('lesson end e2e passed');
} catch (error) {
  console.error(`lesson end e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
