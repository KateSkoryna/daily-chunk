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
const sentences = {
  warte: { words: ['Ich', 'warte', 'am', 'Bahnhof.'], lemma: 'Bahnhof' },
  sucht: {
    words: ['Sie', 'sucht', 'ihre', 'Fahrkarte', 'in', 'der', 'Tasche.'],
    lemma: 'Fahrkarte',
  },
  fährt: {
    words: ['Der', 'Zug', 'fährt', 'heute', 'von', 'Gleis', 'drei', 'ab.'],
    lemma: 'Gleis',
  },
};

async function answerCardRight() {
  const field = page.getByRole('textbox', { name: 'The missing word' });
  await page
    .getByText(/Type the missing word|Put the words in order/)
    .waitFor();
  const text = await page.locator('body').innerText();
  const sentence = Object.entries(sentences).find(([marker]) =>
    text.includes(marker),
  )?.[1];
  assert.ok(sentence, 'the card shows one of the demo sentences');

  if (await field.count()) {
    await field.fill(sentence.lemma);
    await button('Check').click();
    return;
  }
  for (const word of sentence.words) {
    await page.getByRole('button', { name: word, exact: true }).first().click();
  }
}

async function openStats() {
  await tab('Stats').locator('visible=true').click();
  await page.waitForURL('**/stats');
}

try {
  step('the demo lesson is finished today');
  await finishDemoLesson(page, server.url, step);
  await page.getByText('Lesson finished').waitFor();

  step('a review answer is given on a Thursday of next week');
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  const today = new Date();
  const nextThursday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - ((today.getDay() + 6) % 7) + 10,
    11,
  );
  await page.clock.setFixedTime(nextThursday);
  await page.reload();
  await page.getByRole('link', { name: /Start review · 3 words due/ }).click();
  await page.waitForURL('**/review/session');
  await answerCardRight();
  await page.getByText(/Correct\./).waitFor();
  await button('Next card').click();
  await page.getByText('2 / 3').waitFor();

  step('Week shows only the review answer of this week');
  await page.goto(`${server.url}/stats`);
  await page.getByRole('img', { name: '1 word learned this week' }).waitFor();
  await page.getByText('1 this week', { exact: true }).waitFor();

  step('Week names the days it covers');
  const dateText = (date) =>
    [date.getDate(), date.getMonth() + 1, date.getFullYear() % 100]
      .map((part) => String(part).padStart(2, '0'))
      .join('.');
  const monday = new Date(
    nextThursday.getFullYear(),
    nextThursday.getMonth(),
    nextThursday.getDate() - 3,
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
  );
  await page
    .getByText(
      monday.getMonth() === sunday.getMonth()
        ? `${String(monday.getDate()).padStart(2, '0')}–${dateText(sunday)}`
        : `${dateText(monday)}–${dateText(sunday)}`,
      { exact: true },
    )
    .waitFor();

  step('Month names the month and shows its weeks');
  await tab('Month').click();
  const monthName = nextThursday.toLocaleString('en-US', { month: 'short' });
  await page
    .getByText(`${monthName} ${nextThursday.getFullYear()}`, { exact: true })
    .waitFor();
  await page.getByRole('img', { name: /words? learned this month/ }).waitFor();
  await page.getByText('W1', { exact: true }).waitFor();

  step('Year names the year and shows its months');
  await tab('Year').click();
  await page
    .getByText(String(nextThursday.getFullYear()), { exact: true })
    .waitFor();
  await page.getByRole('img', { name: /words? learned this year/ }).waitFor();

  step('word types, success, hardest and the tiles');
  await page.getByText(/^\d+ words?$/).waitFor();
  await page.getByRole('img', { name: /words? by part of speech/ }).waitFor();
  await page.getByText('Success', { exact: true }).waitFor();
  await page.getByText('Challenge', { exact: true }).waitFor();
  await page.getByText('Practice', { exact: true }).waitFor();
  await page.getByText('Speech', { exact: true }).waitFor();

  step('the numbers survive a reload');
  await page.reload();
  await page.getByRole('img', { name: '1 word learned this week' }).waitFor();

  step('the tab is reachable from the tab bar');
  await page.goto(server.url);
  await openStats();
  await page.getByRole('img', { name: '1 word learned this week' }).waitFor();

  assert.deepEqual(problems, []);
  console.log('stats e2e passed');
} catch (error) {
  console.error(`stats e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
