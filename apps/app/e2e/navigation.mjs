import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { serveDist } from './serve-dist.mjs';
import { finishFlashcardsUpToDone } from './section-done.mjs';
import { startDemoLesson } from './start-demo-lesson.mjs';

const distFolder = fileURLToPath(new URL('../dist', import.meta.url));
const tabs = [
  { name: 'Home', path: '/' },
  { name: 'Lessons', path: '/lessons' },
  { name: 'Score', path: '/score', heading: 'Your rank' },
  { name: 'Stats', path: '/stats' },
];
const drawerItems = [
  { name: 'My account', path: '/account' },
  { name: 'Daily review', path: '/review' },
  { name: 'Word bank', path: '/word-bank' },
  { name: 'Boss round', path: '/boss' },
  { name: 'Settings', path: '/settings' },
  { name: 'Help & feedback', path: '/settings' },
];

const server = await serveDist(distFolder);
const browser = await chromium.launch();
let page = await browser.newPage({ locale: 'en-US' });
let dialog = page.getByRole('alertdialog');
const pathname = () => new URL(page.url()).pathname;
const openApp = async (path) => {
  await page.goto(server.url + path);
  await page
    .getByRole('button', { name: 'Menu', exact: true })
    .or(page.getByRole('button', { name: /Back|Quit/ }))
    .first()
    .waitFor();
};

const startInNewBrowser = async () => {
  await page.close();
  page = await browser.newPage({ locale: 'en-US' });
  dialog = page.getByRole('alertdialog');
  await startDemoLesson(page, server.url);
};

try {
  await openApp('/');
  const tabBar = page.getByRole('tablist', { name: 'Main' });
  for (const tab of tabs) {
    await tabBar.getByRole('tab', { name: tab.name }).click();
    await page.waitForURL((url) => url.pathname === tab.path);
    await (
      tab.path === '/'
        ? page.getByRole('textbox', { name: 'Word 1' })
        : page.getByRole('heading', { name: tab.heading ?? tab.name })
    ).waitFor();
    assert.equal(
      await tabBar
        .getByRole('tab', { name: tab.name })
        .getAttribute('aria-selected'),
      'true',
      `${tab.name} tab is selected`,
    );
  }

  for (const item of drawerItems) {
    await openApp('/');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const menu = page.getByRole('navigation', { name: 'App menu' });
    await menu.waitFor();
    await menu.getByRole('link', { name: item.name }).click();
    await page.waitForURL((url) => url.pathname === item.path);
    await menu.waitFor({ state: 'hidden' });
  }

  await openApp('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const profileMenu = page.getByRole('navigation', { name: 'App menu' });
  await profileMenu.getByText('Version ', { exact: false }).waitFor();
  await profileMenu.getByRole('link', { name: /^\[Your name\]/ }).click();
  await page.waitForURL((url) => url.pathname === '/account');

  await openApp('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('navigation', { name: 'App menu' }).waitFor();
  await page.waitForFunction(
    () => document.activeElement?.getAttribute('aria-label') === 'Close menu',
  );
  await page.keyboard.press('Escape');
  await page
    .getByRole('navigation', { name: 'App menu' })
    .waitFor({ state: 'hidden' });

  await startDemoLesson(page, server.url);
  await openApp('/lesson/translate');
  await page.getByRole('button', { name: 'Quit' }).click();
  await dialog.getByText('Leave the lesson?').waitFor();
  await dialog.getByRole('button', { name: 'Keep going' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(pathname(), '/lesson/translate');

  await page.getByRole('button', { name: 'Quit' }).click();
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.waitForURL((url) => url.pathname === '/');

  const mainTab = (name) =>
    page.getByRole('tab', { name, exact: true }).locator('visible=true');

  await startInNewBrowser();
  await mainTab('Lessons').click();
  await dialog.getByText('Leave the lesson?').waitFor();
  await dialog.getByRole('button', { name: 'Keep going' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await mainTab('Lessons').click();
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.waitForURL('**/lessons');

  await startInNewBrowser();
  await openApp('/');
  await page.evaluate(() => {
    window.history.pushState({}, '', '/lesson/translate');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await page.getByRole('button', { name: 'Quit' }).waitFor();
  await page.goBack();
  await dialog.getByText('Leave the lesson?').waitFor();
  await dialog.getByRole('button', { name: 'Keep going' }).click();
  assert.equal(pathname(), '/lesson/translate');

  await page.goto(`${server.url}/lesson/done`);
  await page.waitForURL('**/lesson/overview');
  assert.equal(await page.getByRole('alertdialog').count(), 0);

  await startInNewBrowser();
  await finishFlashcardsUpToDone(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.waitForURL('**/lesson/overview');
  assert.equal(await page.getByRole('alertdialog').count(), 0);
  await page.getByText('+20 XP').first().waitFor();
  await page.getByText('Flashcards', { exact: true }).click();
  await page.waitForURL('**/lesson/flashcards');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForURL('**/lesson/crossword');
  const steps = page.getByRole('toolbar').locator('visible=true');
  await steps
    .getByRole('button', { name: 'Go to: Flashcards, Done', exact: true })
    .waitFor();
  await page.goto(`${server.url}/lesson/answer`);
  await page.getByText('Question 1 of 3').waitFor();
  assert.equal(await steps.getByTestId('segment-done').count(), 1);
  assert.equal(await steps.getByTestId('segment-upcoming').count(), 5);
  await page.setViewportSize({ width: 390, height: 844 });
  const bar = await steps.getByTestId('segment-upcoming').last().boundingBox();
  assert.ok(bar.x + bar.width <= 390 - 24 + 1, 'the stepper fits its column');
  for (const button of await steps.getByRole('button').all()) {
    assert.ok((await button.boundingBox()).width >= 48, 'steps are 48px wide');
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page
    .getByRole('button', { name: 'Quit' })
    .locator('visible=true')
    .click();
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.waitForURL((url) => url.pathname === '/');
  await page.getByText('0', { exact: true }).first().waitFor();

  await startInNewBrowser();
  await finishFlashcardsUpToDone(page);
  await page.getByRole('button', { name: 'Quit' }).click();
  await dialog.getByText('Your lesson is saved.', { exact: false }).waitFor();
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.waitForURL((url) => url.pathname === '/');
  await page.getByText('0', { exact: true }).first().waitFor();
  await page.goto(`${server.url}/lesson/overview`);
  await page.getByText('+20 XP').first().waitFor();

  await page.goto(server.url);
  for (const [index, word] of ['verspätet', 'Katze', 'Baum'].entries()) {
    await page.getByRole('textbox', { name: `Word ${index + 1}` }).fill(word);
  }
  await page.getByRole('button', { name: 'Check my words' }).click();
  await page.waitForURL('**/confirm');
  await mainTab('Stats').click();
  await dialog.getByText('Leave without a lesson?').waitFor();
  await dialog.getByRole('button', { name: 'Keep going' }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(pathname(), '/confirm');
  await mainTab('Stats').click();
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.waitForURL('**/stats');
  await page.goto(`${server.url}/confirm`);
  await page.getByRole('button', { name: 'Start lesson' }).click();
  await page.waitForURL('**/lesson/overview');
  assert.equal(await page.getByText('+20 XP').count(), 0);
  await page.goto(`${server.url}/dev/storage-check`);
  await page.getByText('lesson: lesson-1 flashcards 3/3').waitFor();
  await page.getByText('lesson: lesson-2', { exact: true }).waitFor();

  await page.goto(server.url);
  await page.getByText('Lesson 2 · 0/7').waitFor();
  await page.getByRole('button', { name: 'Start lesson ›' }).waitFor();
  await page.getByRole('link', { name: '+1 unfinished ›' }).click();
  await page.waitForURL('**/lessons');
  await page.getByText('Not finished').waitFor();
  await page
    .getByRole('button', { expanded: false })
    .filter({ hasText: 'Lesson 1' })
    .click();
  await page.getByText('Accuracy').waitFor();
  await page.getByRole('button', { name: 'Words of lesson 1' }).click();
  await page.getByText('Lesson 1 · 3 words').waitFor();
  await page.getByRole('button', { name: 'Continue lesson' }).click();
  await page.waitForURL('**/lesson/overview');
  await page.getByText('+20 XP').first().waitFor();
  await page.getByRole('button', { name: 'Continue lesson' }).waitFor();

  await startInNewBrowser();
  await page.getByRole('button', { name: 'Next card' }).click();
  await page.getByText('Card 2 of 3').waitFor();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await dialog.getByText('Leave this section?').waitFor();
  await dialog.getByRole('button', { name: 'Keep going' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await page.getByText('Card 2 of 3').waitFor();
  await page.getByRole('button', { name: 'Go to: Crossword' }).click();
  await dialog.getByText('Leave this section?').waitFor();
  await dialog.getByRole('button', { name: 'Keep going' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.waitForURL('**/lesson/overview');
  await dialog.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: /^2.*Crossword/ }).click();
  await page.waitForURL('**/lesson/crossword');
  await page
    .getByRole('button', { name: 'Back', exact: true })
    .locator('visible=true')
    .click();
  await page.waitForURL('**/lesson/overview');
  assert.equal(await dialog.count(), 0);

  await page
    .getByRole('button', { name: /^1.*Flashcards/ })
    .locator('visible=true')
    .click();
  await page.getByRole('button', { name: 'Next card' }).click();
  await page.getByText('Card 2 of 3').waitFor();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await dialog.getByText('Leave this section?').waitFor();
  await page.goBack();
  await dialog.getByText('Leave the lesson?').waitFor();
  assert.equal(await dialog.count(), 1);
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.getByRole('textbox', { name: 'Word 1' }).waitFor();

  await startInNewBrowser();
  await page.getByRole('button', { name: 'Quit' }).click();
  await dialog.getByRole('button', { name: 'Leave' }).click();
  await page.waitForURL((url) => url.pathname === '/');
  await page.goBack();
  await page.waitForTimeout(1500);
  assert.notEqual((await page.locator('body').innerText()).trim(), '');

  await page.close();
  page = await browser.newPage({ locale: 'en-US' });
  dialog = page.getByRole('alertdialog');
  await page.goto(`${server.url}/lesson/flashcards`);
  await page.waitForURL((url) => url.pathname === '/');
  assert.equal(await dialog.count(), 0);

  console.log('navigation e2e passed');
} finally {
  await browser.close();
  server.close();
}
