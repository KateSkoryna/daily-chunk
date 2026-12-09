import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { serveDist } from './serve-dist.mjs';
import {
  finishFlashcards,
  goToNextSection,
  waitForSectionDone,
} from './section-done.mjs';
import { startDemoLesson } from './start-demo-lesson.mjs';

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

const answers = [
  'Ich warte am Bahnhof auf meinen Zug, der leider Verspätung hat.',
  'Ja, ich habe meine Fahrkarte gestern online für den Zug gekauft.',
  'Mein Zug nach Berlin fährt heute von Gleis drei ab.',
];
const button = (name) => page.getByRole('button', { name, exact: true });

try {
  step('flashcards');
  await startDemoLesson(page, server.url);
  await finishFlashcards(page);

  step('crossword');
  const crossword = [
    ['1 down, letter 1, empty', 'BAHNHOF'],
    ['3 down, letter 2, empty', 'GLEIS'],
    ['4 across, letter 1, empty', 'FAHRKARTE'],
  ];
  for (const [cell, word] of crossword) {
    await button(cell).click();
    for (const letter of word) {
      if (await page.getByLabel('Type the word').count()) {
        await page.keyboard.press(letter);
      }
    }
  }
  await waitForSectionDone(page, 'Sheriff badge: 2 of 7');
  await goToNextSection(page, '/lesson/listen');

  step('listen');
  await page.getByRole('tab', { name: '2 · Repeat' }).click();
  for (const phrase of [1, 2, 3]) {
    if (phrase > 1) await button('Next phrase').click();
    await page.getByText(`Phrase ${phrase} of 3 · Repeat 1 of 3`).waitFor();
    await button('Record your repeat').click();
    await page.waitForTimeout(800);
    await button('Stop recording').click();
    await page.getByText(`Phrase ${phrase} of 3 · Repeat 2 of 3`).waitFor();
  }
  await waitForSectionDone(page, 'Sheriff badge: 3 of 7');
  await goToNextSection(page, '/lesson/read');

  step('read');
  await button('Start the quiz').click();
  for (const answer of ['eine halbe Stunde', '18:40', 'im Internet', '', '']) {
    const option = answer
      ? page.getByRole('radio', { name: new RegExp(`^${answer}`) })
      : page.getByRole('radio').first();
    await option.click();
    const nextQuestion = button('Next →');
    if ((await nextQuestion.getAttribute('aria-disabled')) !== 'true') {
      await nextQuestion.click();
    }
  }
  await waitForSectionDone(page, 'Sheriff badge: 4 of 7');
  await goToNextSection(page, '/lesson/answer');

  step('answer');
  for (const [index, answer] of answers.entries()) {
    await page.getByText(`Question ${index + 1} of 3`).waitFor();
    for (const word of answer.split(' ')) await button(word).first().click();
    if (index < 2) await button('Next →').click();
  }
  await waitForSectionDone(page, 'Sheriff badge: 5 of 7');
  await goToNextSection(page, '/lesson/gap-fill');

  step('gap fill');
  const groups = page.getByRole('radiogroup');
  await groups.first().waitFor();
  for (let index = 0; index < 6; index += 1) {
    await groups.nth(index).getByRole('radio').first().click();
  }
  await button('Check').click();
  await waitForSectionDone(page, 'Sheriff badge: 6 of 7');
  await goToNextSection(page, '/lesson/translate');

  step('translate');
  for (const sentence of [1, 2, 3]) {
    await page.getByText(`Sentence ${sentence} of 3`).waitFor();
    await page
      .getByRole('textbox', { name: 'Your translation' })
      .fill('Mein Zug');
    await button('Check').click();
    await page.getByText('Almost · 1 fix').waitFor();
    if (sentence < 3) await button('Next →').click();
  }

  step('see the section screen flow into the lesson end by itself');
  await waitForSectionDone(page, 'Sheriff badge earned');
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
