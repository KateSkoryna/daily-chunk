import {
  finishFlashcards,
  goToNextSection,
  waitForSectionDone,
} from './section-done.mjs';
import { startDemoLesson } from './start-demo-lesson.mjs';

const answers = [
  'Ich warte am Bahnhof auf meinen Zug, der leider Verspätung hat.',
  'Ja, ich habe meine Fahrkarte gestern online für den Zug gekauft.',
  'Mein Zug nach Berlin fährt heute von Gleis drei ab.',
];
export async function finishDemoLesson(page, baseUrl, onStep = () => {}) {
  const button = (name) => page.getByRole('button', { name, exact: true });
  onStep('flashcards');
  await startDemoLesson(page, baseUrl);
  await finishFlashcards(page);

  onStep('crossword');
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

  onStep('listen');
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

  onStep('read');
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

  onStep('answer');
  for (const [index, answer] of answers.entries()) {
    await page.getByText(`Question ${index + 1} of 3`).waitFor();
    for (const word of answer.split(' ')) await button(word).first().click();
    if (index < 2) await button('Next →').click();
  }
  await waitForSectionDone(page, 'Sheriff badge: 5 of 7');
  await goToNextSection(page, '/lesson/gap-fill');

  onStep('gap fill');
  const groups = page.getByRole('radiogroup');
  await groups.first().waitFor();
  for (let index = 0; index < 6; index += 1) {
    await groups.nth(index).getByRole('radio').first().click();
  }
  await button('Check').click();
  await waitForSectionDone(page, 'Sheriff badge: 6 of 7');
  await goToNextSection(page, '/lesson/translate');

  onStep('translate');
  for (const sentence of [1, 2, 3]) {
    await page.getByText(`Sentence ${sentence} of 3`).waitFor();
    await page
      .getByRole('textbox', { name: 'Your translation' })
      .fill('Mein Zug');
    await button('Check').click();
    await page.getByText('Almost · 1 fix').waitFor();
    if (sentence < 3) await button('Next →').click();
  }
  await waitForSectionDone(page, 'Sheriff badge earned');
}
