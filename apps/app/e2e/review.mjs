import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { finishDemoLesson } from './finish-demo-lesson.mjs';
import { serveDist } from './serve-dist.mjs';

const distFolder = fileURLToPath(new URL('../dist', import.meta.url));
const hour = 60 * 60 * 1000;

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

async function answerCard(isRight) {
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
    await field.fill(isRight ? sentence.lemma : 'Zebra');
    await button('Check').click();
    return;
  }
  const tiles = isRight
    ? sentence.words
    : [sentence.words.at(-1), ...sentence.words];
  for (const word of tiles) {
    await page.getByRole('button', { name: word, exact: true }).first().click();
  }
}

try {
  await finishDemoLesson(page, server.url, step);
  await page.getByText('Lesson finished').waitFor();
  const finishedAt = await page.evaluate(() => Date.now());

  step('home shows nothing due on the day of the lesson');
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  await button('Check my words').waitFor();
  assert.equal(await page.getByText(/Start review/).count(), 0);

  step('a day later the three words are due, counted on Home');
  await page.clock.setFixedTime(finishedAt + 25 * hour);
  await page.reload();
  await page.getByRole('link', { name: /Start review · 3 words due/ }).click();
  await page.waitForURL('**/review/session');
  await page.getByText('1 / 3').waitFor();
  assert.equal(await button('Next card').getAttribute('aria-disabled'), 'true');
  await answerCard(true);
  await page.getByText(/Correct\. Next review in 3 days\./).waitFor();
  await button('Next card').click();

  await page.getByText('2 / 3').waitFor();

  step('Quit and the bottom bar ask before leaving the review');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dialog = page.getByRole('alertdialog');
  const stay = async () => {
    await dialog.getByText('Quit the review?').waitFor();
    await dialog.getByRole('button', { name: 'Keep going' }).click();
    await dialog.waitFor({ state: 'hidden' });
    await page.getByText('2 / 3').waitFor();
  };
  await button('Quit').click();
  await stay();
  await page
    .getByRole('tab', { name: 'Lessons' })
    .locator('visible=true')
    .click();
  await stay();
  await button('Menu').locator('visible=true').click();
  await page.getByRole('link', { name: 'Word bank' }).click();
  await stay();
  await answerCard(false);
  await page.getByText('Missed. Same stage, back tomorrow.').waitFor();
  await button('Next card').click();
  await page.getByText('3 / 3').waitFor();

  step('keep the answers after a reload');
  await page.reload();
  await page.getByText('1 / 1').waitFor();
  await page.goto(server.url);
  await page.getByRole('link', { name: /Start review · 1 word due/ }).waitFor();

  step('answer the last card and see the end');
  await page.getByRole('link', { name: /Start review · 1 word due/ }).click();
  await page.waitForURL('**/review/session');
  await page.getByText('1 / 1').waitFor();
  await answerCard(true);
  await button('Finish').click();
  await page.getByRole('heading', { name: 'Review done' }).waitFor();
  await page.getByText('1 of 1 right').waitFor();
  await page.getByRole('heading', { name: 'Got it' }).waitFor();
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  assert.equal(await page.getByText(/Start review/).count(), 0);

  step('the missed word keeps its stage and comes back the next day');
  await page.clock.setFixedTime(finishedAt + 50 * hour);
  await page.reload();
  await page.getByRole('link', { name: /Start review · 1 word due/ }).waitFor();

  step('the review page lists the finished days and starts nothing by itself');
  await page.clock.setFixedTime(finishedAt + 25 * hour);
  await page.goto(`${server.url}/review`);
  await page.getByRole('heading', { name: 'Daily review' }).waitFor();
  await page.getByText('Nothing to review today.').waitFor();
  await page.getByText('Finished · 2 of 3 right').click();
  await page.getByText('Answers', { exact: true }).waitFor();
  await page.getByText('Missed', { exact: true }).waitFor();
  assert.equal(await button('Start review').count(), 0);

  step('with words due the page offers Start and Start opens the cards');
  await page.clock.setFixedTime(finishedAt + 50 * hour);
  await page.goto(`${server.url}/review`);
  await page.getByText('1 word due').waitFor();
  await page.getByText('1 min').waitFor();
  assert.equal(page.url().endsWith('/review'), true);
  await button('Start review').click();
  await page.waitForURL('**/review/session');
  await page.getByText('1 / 1').waitFor();

  assert.deepEqual(problems, []);
  console.log('review e2e passed');
} catch (error) {
  console.error(`review e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
