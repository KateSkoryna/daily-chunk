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

const articles = { masc: 'der', fem: 'die', neut: 'das', plural: 'die' };
const demoWords = [
  { lemma: 'Bahnhof', gender: 'masc', translation: 'station' },
  { lemma: 'Fahrkarte', gender: 'fem', translation: 'ticket' },
  { lemma: 'Gleis', gender: 'neut', translation: 'platform' },
];
const known = demoWords;
const withArticle = (word) => `${articles[word.gender]} ${word.lemma}`;
const sentences = {
  'I am waiting at the station.': ['Ich', 'warte', 'am', 'Bahnhof.'],
  'I do not have a ticket for the train.': [
    'Ich',
    'habe',
    'keine',
    'Fahrkarte',
    'für',
    'den',
    'Zug.',
  ],
  'The train leaves from platform three.': [
    'Der',
    'Zug',
    'fährt',
    'von',
    'Gleis',
    'drei',
    'ab.',
  ],
};

async function whichPart() {
  await page
    .getByText(
      /Type the German word|Pick the translation|Build the sentence|Back to base/,
    )
    .first()
    .waitFor();
  if (await button('Back to base').count()) return 'result';
  if (await page.getByText('Type the German word').count()) return 'type';
  if (await page.getByText('Pick the translation').count()) return 'pick';
  return 'build';
}

async function bodyLines() {
  return (await page.locator('body').innerText())
    .split('\n')
    .map((line) => line.trim());
}

async function answerItem(part, isRight) {
  if (process.env.SHOTS && isRight) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${process.env.SHOTS}/boss-${part}.png` });
  }
  const lines = await bodyLines();
  if (part === 'type') {
    const word = known.find((candidate) =>
      lines.includes(candidate.translation),
    );
    assert.ok(word, 'the prompt is a known translation');
    await page
      .getByRole('textbox', { name: 'The German word' })
      .fill(isRight ? withArticle(word) : 'Zebra');
    await button('Check').click();
  } else if (part === 'pick') {
    const word = known.find((candidate) =>
      lines.includes(withArticle(candidate)),
    );
    assert.ok(word, 'the prompt is a known German word');
    await page
      .getByRole('radio', { name: word.translation, exact: true })
      .click();
  } else {
    const prompt = Object.keys(sentences).find((sentence) =>
      lines.includes(sentence),
    );
    assert.ok(prompt, 'the prompt is a known sentence');
    for (const tile of sentences[prompt]) {
      await page
        .getByRole('button', { name: tile, exact: true })
        .first()
        .click();
    }
    await button('Check').click();
  }
  await page.getByRole('status').first().waitFor();
}

async function goOn() {
  const next = page.getByRole('button', { name: /^(Next|See the result)$/ });
  await next.click();
  await next.waitFor({ state: 'detached' });
}

try {
  step('finish one lesson, the boss round is not ready yet');
  await finishDemoLesson(page, server.url, step);
  await page.getByText('Lesson finished').waitFor();
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  await page.goto(`${server.url}/boss`);
  await page.getByText('Boss round in 4 lessons').waitFor();
  await page.getByText('1/5', { exact: true }).waitFor();
  await page.getByText('No boss rounds yet.').waitFor();
  await page.goto(server.url);

  step('four more lessons, Home opens the boss round');
  await page.goto(`${server.url}/dev/seed-lessons`);
  await button('Add 4 finished lessons').click();
  await page.getByText('4 lessons added').waitFor();
  await page.goto(server.url);
  await page.getByText('5/5', { exact: true }).waitFor();
  await page.getByText('Boss round is ready').waitFor();
  await page.getByRole('link', { name: 'Start the round' }).click();
  await page.waitForURL('**/boss/session');
  await page.getByText('Type the German word').waitFor();
  await page.getByText(/A · Type it 0\/3/).waitFor();
  await page.getByRole('img', { name: '3 of 3 lives left' }).waitFor();

  step('Quit asks before leaving the round');
  await button('Quit').click();
  const dialog = page.getByRole('alertdialog');
  await dialog.getByText('Leave the boss round?').waitFor();
  await dialog.getByRole('button', { name: 'Keep going' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(page.url().endsWith('/boss/session'));

  step('three wrong answers fail the round');
  for (let wrong = 1; wrong <= 3; wrong += 1) {
    assert.equal(await whichPart(), 'type');
    await answerItem('type', false);
    await page.getByText(/Not quite\. The right answer/).waitFor();
    await page
      .getByRole('img', {
        name: `${3 - wrong} of 3 lives left`,
      })
      .waitFor();
    await goOn();
  }
  await page.getByText(/boss round failed/).waitFor();
  await page.getByText('+0', { exact: true }).waitFor();

  step('try again and answer everything right');
  await button('Try again').click();
  let xp = 0;
  const lessonsXp = 240 + 4 * 100;
  let items = 0;
  for (;;) {
    const part = await whichPart();
    if (part === 'result') break;
    await answerItem(part, true);
    await page.getByText('Right.').waitFor();
    items += 1;
    await goOn();
  }
  assert.equal(items, 3 + 3 + 3);
  await page.getByText('Congratulations!', { exact: true }).waitFor();
  if (process.env.SHOTS) {
    await page.screenshot({ path: `${process.env.SHOTS}/boss-passed.png` });
  }
  xp = items * 10;
  await page.getByText(`+${xp}`, { exact: true }).waitFor();
  await page.getByText(`${items} of ${items} right`).waitFor();

  step('Home has the XP and the counter starts again after a reload');
  await button('Back to base').click();
  await page.waitForURL((url) => url.pathname === '/');
  await page
    .getByText(String(lessonsXp + xp), { exact: false })
    .first()
    .waitFor();
  await page.goto(server.url);
  await page
    .getByText(String(lessonsXp + xp), { exact: false })
    .first()
    .waitFor();
  await page.getByText('0/5', { exact: true }).waitFor();

  step('the boss page lists both rounds with their mistakes');
  await page.goto(`${server.url}/boss`);
  await page.getByText('Finished', { exact: true }).waitFor();
  await page.getByRole('img', { name: 'Passed' }).waitFor();
  await page.getByRole('img', { name: 'Failed' }).waitFor();
  await page.getByText('Boss round 1', { exact: true }).first().waitFor();
  await page.getByText(`+${xp} XP`, { exact: true }).waitFor();
  await page.getByRole('img', { name: '3 of 3 lives left' }).first().waitFor();
  await page.getByRole('img', { name: '0 of 3 lives left' }).first().waitFor();

  step('a past round can be played again');
  await button('Retake').first().click();
  await page.waitForURL('**/boss/session?round=*');
  await page.getByText('Type the German word').waitFor();

  step('Quit goes back to the Boss page, not to Home');
  await button('Quit').click();
  const leaveDialog = page.getByRole('alertdialog');
  await leaveDialog.getByRole('button', { name: 'Leave', exact: true }).click();
  await page.waitForURL((url) => url.pathname === '/boss');
  await page.getByText('Finished', { exact: true }).waitFor();

  assert.deepEqual(problems, []);
  console.log('boss e2e passed');
} catch (error) {
  console.error(`boss e2e failed at step: ${currentStep}`);
  throw error;
} finally {
  await browser.close();
  server.close();
}
